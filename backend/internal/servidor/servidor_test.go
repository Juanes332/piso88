package servidor_test

import (
	"context"
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"net/http/cookiejar"
	"net/http/httptest"
	"os"
	"strings"
	"sync"
	"testing"

	"github.com/jackc/pgx/v5/pgxpool"
	"github.com/testcontainers/testcontainers-go/modules/postgres"

	"piso88/internal/plataforma/base"
	"piso88/internal/servidor"
)

var (
	db  *pgxpool.Pool
	url string
)

func TestMain(m *testing.M) { os.Exit(correr(m)) }

func correr(m *testing.M) int {
	ctx := context.Background()
	c, err := postgres.Run(ctx, "postgres:18-alpine", postgres.WithDatabase("piso88"), postgres.BasicWaitStrategies())
	if err != nil {
		fmt.Fprintln(os.Stderr, "testcontainers:", err)
		return 1
	}
	defer c.Terminate(ctx)
	if url, err = c.ConnectionString(ctx, "sslmode=disable"); err == nil {
		db, err = base.Abrir(ctx, url)
	}
	if err != nil {
		fmt.Fprintln(os.Stderr, err)
		return 1
	}
	defer db.Close()
	return m.Run()
}

type persona struct {
	t    *testing.T
	base string
	http *http.Client
}

func arrancar(t *testing.T, intentos int) string {
	t.Helper()
	h, err := servidor.Nuevo(db, servidor.Opciones{IntentosPorMinuto: intentos})
	if err != nil {
		t.Fatal(err)
	}
	s := httptest.NewServer(h)
	t.Cleanup(s.Close)
	return s.URL
}

func visita(t *testing.T, base string) persona {
	jar, _ := cookiejar.New(nil)
	return persona{t, base, &http.Client{Jar: jar}}
}

func (p persona) pide(metodo, ruta, cuerpo string, cabeceras ...string) (int, string, http.Header) {
	p.t.Helper()
	r, _ := http.NewRequest(metodo, p.base+ruta, strings.NewReader(cuerpo))
	for i := 0; i < len(cabeceras); i += 2 {
		r.Header.Set(cabeceras[i], cabeceras[i+1])
	}
	res, err := p.http.Do(r)
	if err != nil {
		p.t.Fatal(err)
	}
	defer res.Body.Close()
	b, _ := io.ReadAll(res.Body)
	return res.StatusCode, string(b), res.Header
}

func (p persona) espera(estado int, metodo, ruta, cuerpo string) string {
	p.t.Helper()
	e, b, _ := p.pide(metodo, ruta, cuerpo)
	if e != estado {
		p.t.Fatalf("%s %s = %d %s, quería %d", metodo, ruta, e, b, estado)
	}
	return b
}

func (p persona) registros() map[string]map[string]any {
	p.t.Helper()
	var r struct{ Registros []map[string]any }
	if err := json.Unmarshal([]byte(p.espera(200, "GET", "/api/registros", "")), &r); err != nil {
		p.t.Fatal(err)
	}
	m := map[string]map[string]any{}
	for _, x := range r.Registros {
		m[x["id"].(string)] = x
	}
	return m
}

func cuenta(email, clave string) string { return fmt.Sprintf(`{"email":%q,"clave":%q}`, email, clave) }

func inquilino(t *testing.T, base, email string) persona {
	p := visita(t, base)
	p.espera(201, "POST", "/api/registro", cuenta(email, "clave-larga-1"))
	return p
}

func TestAcceso(t *testing.T) {
	base := arrancar(t, 1000)
	p := visita(t, base)
	p.espera(401, "GET", "/api/yo", "")
	p.espera(401, "GET", "/api/registros", "")
	p.espera(401, "POST", "/api/cambios", `{"cambios":[]}`)
	p.espera(422, "POST", "/api/registro", cuenta("ana@ejemplo.com", "corta"))
	p.espera(422, "POST", "/api/registro", cuenta("no-es-correo", "clave-larga-1"))
	p.espera(201, "POST", "/api/registro", cuenta(" Ana@Ejemplo.com ", "clave-larga-1"))
	if b := p.espera(200, "GET", "/api/yo", ""); !strings.Contains(b, `"ana@ejemplo.com"`) {
		t.Fatalf("yo = %s", b)
	}

	otra := visita(t, base)
	otra.espera(409, "POST", "/api/registro", cuenta("ANA@ejemplo.com", "clave-larga-2"))
	otra.espera(401, "POST", "/api/sesion", cuenta("ana@ejemplo.com", "clave-larga-2"))
	otra.espera(401, "POST", "/api/sesion", cuenta("nadie@ejemplo.com", "clave-larga-1"))
	otra.espera(200, "POST", "/api/sesion", cuenta("ana@ejemplo.com", "clave-larga-1"))

	// Cambiar la clave cierra las demás sesiones y mantiene la propia.
	p.espera(422, "PUT", "/api/clave", `{"actual":"otra-clave-x","nueva":"clave-nueva-1"}`)
	p.espera(204, "PUT", "/api/clave", `{"actual":"clave-larga-1","nueva":"clave-nueva-1"}`)
	p.espera(200, "GET", "/api/yo", "")
	otra.espera(401, "GET", "/api/yo", "")
	otra.espera(401, "POST", "/api/sesion", cuenta("ana@ejemplo.com", "clave-larga-1"))
	otra.espera(200, "POST", "/api/sesion", cuenta("ana@ejemplo.com", "clave-nueva-1"))

	otra.espera(204, "DELETE", "/api/sesion", "")
	otra.espera(401, "GET", "/api/yo", "")
	p.espera(200, "GET", "/api/yo", "")
}

func TestSalirInvalidaElToken(t *testing.T) {
	base := arrancar(t, 1000)
	p := inquilino(t, base, "token@ejemplo.com")
	_, _, h := p.pide("POST", "/api/sesion", cuenta("token@ejemplo.com", "clave-larga-1"))
	galleta := h.Get("Set-Cookie")
	if !strings.Contains(galleta, "HttpOnly") || !strings.Contains(galleta, "SameSite=Lax") {
		t.Fatalf("cookie = %s", galleta)
	}
	robada := strings.SplitN(galleta, ";", 2)[0]
	ladron := persona{t, base, &http.Client{}}
	if e, _, _ := ladron.pide("GET", "/api/yo", "", "Cookie", robada); e != 200 {
		t.Fatalf("antes de salir = %d", e)
	}
	p.espera(204, "DELETE", "/api/sesion", "")
	if e, _, _ := ladron.pide("GET", "/api/yo", "", "Cookie", robada); e != 401 {
		t.Fatalf("después de salir = %d", e)
	}
}

func TestSesionCaducada(t *testing.T) {
	p := inquilino(t, arrancar(t, 1000), "caduca@ejemplo.com")
	if _, err := db.Exec(t.Context(), `UPDATE sesiones SET caduca = now() - interval '1 second' WHERE usuario_id = (SELECT id FROM usuarios WHERE email = 'caduca@ejemplo.com')`); err != nil {
		t.Fatal(err)
	}
	p.espera(401, "GET", "/api/yo", "")
}

func TestLimiteDeIntentos(t *testing.T) {
	p := visita(t, arrancar(t, 3))
	for range 3 {
		p.espera(401, "POST", "/api/sesion", cuenta("x@ejemplo.com", "clave-larga-1"))
	}
	p.espera(429, "POST", "/api/sesion", cuenta("x@ejemplo.com", "clave-larga-1"))
}

func TestOtroOrigen(t *testing.T) {
	p := inquilino(t, arrancar(t, 1000), "origen@ejemplo.com")
	cuerpo := `{"cambios":[{"id":"n1","parche":{"kind":"nota","t":"hola"}}]}`
	if e, _, _ := p.pide("POST", "/api/cambios", cuerpo, "Sec-Fetch-Site", "cross-site"); e != 403 {
		t.Fatalf("otro origen = %d", e)
	}
	if e, _, _ := p.pide("POST", "/api/cambios", cuerpo, "Sec-Fetch-Site", "same-origin"); e != 200 {
		t.Fatalf("mismo origen = %d", e)
	}
}

func TestSincronizar(t *testing.T) {
	base := arrancar(t, 1000)
	ana, beto := inquilino(t, base, "ana.s@ejemplo.com"), inquilino(t, base, "beto.s@ejemplo.com")

	ana.espera(200, "POST", "/api/cambios", `{"cambios":[{"id":"d1","parche":{"kind":"dia","d":"2026-01-05","water":1}},{"id":"n1","parche":{"kind":"nota","t":"mía"}}]}`)
	ana.espera(200, "POST", "/api/cambios", `{"cambios":[{"id":"d1","parche":{"note":"llovió"}}]}`)
	d := ana.registros()["d1"]
	if d["water"] != 1.0 || d["note"] != "llovió" {
		t.Fatalf("d1 = %v", d)
	}

	// Un lote con un cambio malo no deja nada a medias.
	ana.espera(422, "POST", "/api/cambios", `{"cambios":[{"id":"n1","parche":null},{"id":"g1","parche":{"kind":"gasto","d":"ayer","c":"Comida","n":5}}]}`)
	ana.espera(422, "POST", "/api/cambios", `{"cambios":[{"id":"n2","parche":{"kind":"nota","t":"a\u0000b"}}]}`)
	ana.espera(422, "POST", "/api/cambios", `{"cambios":[{"id":"../x","parche":{"kind":"nota","t":"a"}}]}`)
	if r := ana.registros(); len(r) != 2 {
		t.Fatalf("registros = %v", r)
	}

	// Cada quien ve y borra solo lo suyo.
	if r := beto.registros(); len(r) != 0 {
		t.Fatalf("beto ve %v", r)
	}
	beto.espera(200, "POST", "/api/cambios", `{"cambios":[{"id":"n1","parche":null}]}`)
	if ana.registros()["n1"]["t"] != "mía" {
		t.Fatal("beto borró la nota de ana")
	}
	ana.espera(200, "POST", "/api/cambios", `{"cambios":[{"id":"n1","parche":null}]}`)
	if _, sigue := ana.registros()["n1"]; sigue {
		t.Fatal("la nota no se borró")
	}
}

func TestEtiqueta(t *testing.T) {
	p := inquilino(t, arrancar(t, 1000), "etag@ejemplo.com")
	_, _, h := p.pide("GET", "/api/registros", "")
	if e, _, _ := p.pide("GET", "/api/registros", "", "If-None-Match", h.Get("ETag")); e != 304 {
		t.Fatalf("sin cambios = %d", e)
	}
	p.espera(200, "POST", "/api/cambios", `{"cambios":[{"id":"n1","parche":{"kind":"nota","t":"a"}}]}`)
	if e, _, _ := p.pide("GET", "/api/registros", "", "If-None-Match", h.Get("ETag")); e != 200 {
		t.Fatalf("con cambios = %d", e)
	}
}

// Dos dispositivos que tocan campos distintos del mismo día no se pisan.
func TestLotesSimultaneos(t *testing.T) {
	p := inquilino(t, arrancar(t, 1000), "simultaneo@ejemplo.com")
	var wg sync.WaitGroup
	for i := range 20 {
		wg.Go(func() {
			e, b, _ := p.pide("POST", "/api/cambios", fmt.Sprintf(`{"cambios":[{"id":"d1","parche":{"kind":"dia","d":"2026-01-05","h_%d":1}}]}`, i))
			if e != 200 {
				t.Errorf("lote %d = %d %s", i, e, b)
			}
		})
	}
	wg.Wait()
	d := p.registros()["d1"]
	for i := range 20 {
		if d[fmt.Sprintf("h_%d", i)] != 1.0 {
			t.Fatalf("se perdió h_%d: %v", i, d)
		}
	}
}

func TestFotos(t *testing.T) {
	base := arrancar(t, 1000)
	ana, beto := inquilino(t, base, "ana.f@ejemplo.com"), inquilino(t, base, "beto.f@ejemplo.com")
	jpeg := "\xff\xd8\xff\xe0contenido"
	ana.espera(415, "POST", "/api/fotos", "<svg></svg>")
	ana.espera(413, "POST", "/api/fotos", jpeg+strings.Repeat("x", 3<<20))
	var r struct{ ID string }
	if err := json.Unmarshal([]byte(ana.espera(201, "POST", "/api/fotos", jpeg)), &r); err != nil {
		t.Fatal(err)
	}
	if b := ana.espera(200, "GET", "/api/fotos/"+r.ID, ""); b != jpeg {
		t.Fatalf("foto = %q", b)
	}
	beto.espera(404, "GET", "/api/fotos/"+r.ID, "")
	ana.espera(404, "GET", "/api/fotos/no-es-uuid", "")
}

func TestMigrarDosVeces(t *testing.T) {
	var wg sync.WaitGroup
	for range 3 {
		wg.Go(func() {
			p, err := base.Abrir(t.Context(), url)
			if err != nil {
				t.Error(err)
				return
			}
			p.Close()
		})
	}
	wg.Wait()
}

func TestInterfaz(t *testing.T) {
	carpeta := t.TempDir()
	os.WriteFile(carpeta+"/index.html", []byte("<title>Piso 88</title>"), 0o600)
	h, err := servidor.Nuevo(db, servidor.Opciones{Interfaz: carpeta, IntentosPorMinuto: 10})
	if err != nil {
		t.Fatal(err)
	}
	s := httptest.NewServer(h)
	defer s.Close()
	p := visita(t, s.URL)
	if b := p.espera(200, "GET", "/habitos", ""); !strings.Contains(b, "Piso 88") {
		t.Fatalf("ruta de la interfaz = %s", b)
	}
	p.espera(404, "GET", "/assets/no-existe.js", "")
	if b := p.espera(404, "GET", "/api/no-existe", ""); !strings.Contains(b, "no_existe") {
		t.Fatalf("api = %s", b)
	}
}
