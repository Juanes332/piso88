// Package registroshttp expone la sincronización por HTTP.
package registroshttp

import (
	"encoding/json"
	"errors"
	"fmt"
	"net/http"

	"piso88/internal/plataforma/web"
	"piso88/internal/registros"
)

type API struct{ Servicio registros.Servicio }

func (a API) Rutas(m *http.ServeMux, guardia func(http.Handler) http.Handler) {
	m.Handle("GET /api/registros", guardia(web.Manejador(a.listar)))
	m.Handle("POST /api/cambios", guardia(web.Manejador(a.aplicar)))
}

type lista struct {
	Revision  int64           `json:"revision"`
	Registros json.RawMessage `json:"registros"`
}

func (a API) listar(w http.ResponseWriter, r *http.Request) error {
	l, revision, err := a.Servicio.Listar(r.Context(), web.Usuario(r))
	if err != nil {
		return err
	}
	// La etiqueta lleva a la persona: dos cuentas en un mismo navegador no comparten caché.
	etiqueta := fmt.Sprintf(`"%s-%d"`, web.Usuario(r), revision)
	w.Header().Set("Cache-Control", "private, no-cache")
	w.Header().Set("ETag", etiqueta)
	if r.Header.Get("If-None-Match") == etiqueta {
		w.WriteHeader(http.StatusNotModified)
		return nil
	}
	web.JSON(w, http.StatusOK, lista{revision, l})
	return nil
}

func (a API) aplicar(w http.ResponseWriter, r *http.Request) error {
	c, err := web.Leer[struct {
		Cambios []registros.Cambio `json:"cambios"`
	}](w, r, 4<<20)
	if err != nil {
		return err
	}
	revision, err := a.Servicio.Aplicar(r.Context(), web.Usuario(r), c.Cambios)
	switch {
	case errors.Is(err, registros.ErrInvalido):
		return web.Falla(http.StatusUnprocessableEntity, "invalido", err.Error())
	case errors.Is(err, registros.ErrLleno):
		return web.Falla(http.StatusInsufficientStorage, "lleno", "Tu espacio está lleno: borra algo para seguir guardando")
	case err != nil:
		return err
	}
	web.JSON(w, http.StatusOK, map[string]int64{"revision": revision})
	return nil
}
