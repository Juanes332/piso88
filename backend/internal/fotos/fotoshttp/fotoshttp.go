// Package fotoshttp expone las fotos por HTTP.
package fotoshttp

import (
	"errors"
	"io"
	"net/http"

	"piso88/internal/fotos"
	"piso88/internal/plataforma/web"
)

type API struct{ Servicio fotos.Servicio }

func (a API) Rutas(m *http.ServeMux, guardia func(http.Handler) http.Handler) {
	m.Handle("POST /api/fotos", guardia(web.Manejador(a.guardar)))
	m.Handle("GET /api/fotos/{id}", guardia(web.Manejador(a.leer)))
}

func (a API) guardar(w http.ResponseWriter, r *http.Request) error {
	b, err := io.ReadAll(http.MaxBytesReader(w, r.Body, fotos.MaxBytes))
	if err != nil {
		return err
	}
	id, err := a.Servicio.Guardar(r.Context(), web.Usuario(r), b)
	switch {
	case errors.Is(err, fotos.ErrFormato):
		return web.Falla(http.StatusUnsupportedMediaType, "formato", "La foto debe ser JPEG")
	case errors.Is(err, fotos.ErrLleno):
		return web.Falla(http.StatusInsufficientStorage, "lleno", "Ya no caben más fotos")
	case err != nil:
		return err
	}
	web.JSON(w, http.StatusCreated, map[string]string{"id": id})
	return nil
}

func (a API) leer(w http.ResponseWriter, r *http.Request) error {
	b, err := a.Servicio.Leer(r.Context(), web.Usuario(r), r.PathValue("id"))
	if errors.Is(err, fotos.ErrNoExiste) {
		return web.Falla(http.StatusNotFound, "no_existe", "Esa foto no existe")
	}
	if err != nil {
		return err
	}
	w.Header().Set("Content-Type", "image/jpeg")
	w.Header().Set("Cache-Control", "private, max-age=31536000, immutable")
	_, err = w.Write(b)
	return err
}
