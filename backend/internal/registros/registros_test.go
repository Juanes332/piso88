package registros_test

import (
	"encoding/json"
	"errors"
	"testing"

	"piso88/internal/catalogo"
	"piso88/internal/registros"
)

func datos(t *testing.T, s string) registros.Datos {
	t.Helper()
	var d registros.Datos
	if err := json.Unmarshal([]byte(s), &d); err != nil {
		t.Fatal(err)
	}
	return d
}

func igual(t *testing.T, d registros.Datos, quiero string) {
	t.Helper()
	b, _ := json.Marshal(d)
	if string(b) != quiero {
		t.Fatalf("quedó %s, quería %s", b, quiero)
	}
}

func TestFundir(t *testing.T) {
	c := catalogo.Nuevo()
	actuales := map[string]registros.Datos{"d1": datos(t, `{"kind":"dia","d":"2026-01-05","water":3,"note":"hola"}`)}

	t.Run("conserva los campos que el parche no toca y null borra", func(t *testing.T) {
		f, err := c.Fundir(actuales, []registros.Cambio{{ID: "d1", Parche: datos(t, `{"water":4,"note":null}`)}})
		if err != nil {
			t.Fatal(err)
		}
		igual(t, f["d1"], `{"d":"2026-01-05","kind":"dia","water":4}`)
		igual(t, actuales["d1"], `{"d":"2026-01-05","kind":"dia","note":"hola","water":3}`)
	})
	t.Run("suma los cambios de un mismo registro dentro del lote", func(t *testing.T) {
		f, err := c.Fundir(actuales, []registros.Cambio{
			{ID: "d1", Parche: nil},
			{ID: "d1", Parche: datos(t, `{"kind":"dia","d":"2026-01-05"}`)},
			{ID: "d1", Parche: datos(t, `{"h_x":1}`)},
		})
		if err != nil {
			t.Fatal(err)
		}
		igual(t, f["d1"], `{"d":"2026-01-05","h_x":1,"kind":"dia"}`)
	})

	for nombre, cambio := range map[string]registros.Cambio{
		"tipo desconocido":       {ID: "x", Parche: datos(t, `{"kind":"otro"}`)},
		"sin tipo":               {ID: "x", Parche: datos(t, `{"t":"a"}`)},
		"cambio de tipo":         {ID: "d1", Parche: datos(t, `{"kind":"nota","t":"a"}`)},
		"regla de negocio":       {ID: "d1", Parche: datos(t, `{"sleep":30}`)},
		"campo con otra forma":   {ID: "d1", Parche: datos(t, `{"water":"mucha"}`)},
		"avance que no es cifra": {ID: "d1", Parche: datos(t, `{"h_x":"si"}`)},
		"enlace que no es https": {ID: "x", Parche: datos(t, `{"kind":"disco","t":"a","l":"javascript:alert(1)"}`)},
		"evento sin día":         {ID: "x", Parche: datos(t, `{"kind":"item","type":"evento","t":"a"}`)},
	} {
		t.Run("rechaza "+nombre, func(t *testing.T) {
			if _, err := c.Fundir(actuales, []registros.Cambio{cambio}); !errors.Is(err, registros.ErrInvalido) {
				t.Fatalf("error = %v", err)
			}
		})
	}
}
