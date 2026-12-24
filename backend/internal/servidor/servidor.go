// Package servidor une los módulos con sus adaptadores. Es el único sitio que los conoce a todos.
package servidor

import (
	"net/http"
	"os"
	"path"
	"path/filepath"
	"strings"

	"github.com/jackc/pgx/v5/pgxpool"

	"piso88/internal/catalogo"
	"piso88/internal/fotos"
	"piso88/internal/fotos/fotoshttp"
	"piso88/internal/fotos/fotospg"
	"piso88/internal/identidad"
	"piso88/internal/identidad/argon"
	"piso88/internal/identidad/identidadhttp"
	"piso88/internal/identidad/identidadpg"
	"piso88/internal/plataforma/web"
	"piso88/internal/registros"
	"piso88/internal/registros/registroshttp"
	"piso88/internal/registros/registrospg"
)

type Opciones struct {
	// Interfaz es la carpeta con la interfaz compilada. Vacía en desarrollo, donde la sirve Vite.
	Interfaz          string
	CookieSegura      bool
	Proxy             bool
	IntentosPorMinuto int
}

func Nuevo(db *pgxpool.Pool, o Opciones) (http.Handler, error) {
	ident, err := identidad.Nuevo(identidadpg.Repositorio{DB: db}, argon.Cifrador{})
	if err != nil {
		return nil, err
	}
	acceso := identidadhttp.API{
		Servicio:     ident,
		Limite:       &web.Limite{PorMinuto: o.IntentosPorMinuto, Proxy: o.Proxy},
		CookieSegura: o.CookieSegura,
	}

	m := http.NewServeMux()
	acceso.Rutas(m)
	registroshttp.API{Servicio: registros.Servicio{Repo: registrospg.Repositorio{DB: db}, Catalogo: catalogo.Nuevo()}}.Rutas(m, acceso.Guardia)
	fotoshttp.API{Servicio: fotos.Servicio{Repo: fotospg.Repositorio{DB: db}}}.Rutas(m, acceso.Guardia)
	m.Handle("GET /api/salud", web.Manejador(func(w http.ResponseWriter, r *http.Request) error {
		if err := db.Ping(r.Context()); err != nil {
			return web.Falla(http.StatusServiceUnavailable, "sin_base", "La base de datos no responde")
		}
		web.JSON(w, http.StatusOK, map[string]bool{"ok": true})
		return nil
	}))
	m.Handle("/api/", web.Manejador(func(http.ResponseWriter, *http.Request) error {
		return web.Falla(http.StatusNotFound, "no_existe", "Esa ruta no existe")
	}))
	if o.Interfaz != "" {
		m.Handle("/", interfaz(o.Interfaz))
	}
	return web.Seguro(m), nil
}

// interfaz sirve los archivos compilados y entrega index.html en las rutas que resuelve el navegador.
func interfaz(carpeta string) http.Handler {
	archivos := http.FileServer(http.Dir(carpeta))
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		ruta := path.Clean("/" + r.URL.Path)
		info, err := os.Stat(filepath.Join(carpeta, filepath.FromSlash(ruta)))
		switch {
		case err == nil && !info.IsDir() && ruta != "/index.html":
			if strings.HasPrefix(ruta, "/assets/") {
				w.Header().Set("Cache-Control", "public, max-age=31536000, immutable")
			}
			archivos.ServeHTTP(w, r)
		case strings.HasPrefix(ruta, "/assets/"):
			http.NotFound(w, r)
		default:
			w.Header().Set("Cache-Control", "no-cache")
			http.ServeFile(w, r, filepath.Join(carpeta, "index.html"))
		}
	})
}
