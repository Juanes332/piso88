// Package fotos guarda las imágenes de metas y portadas de libros.
package fotos

import (
	"context"
	"errors"
	"net/http"
)

const (
	MaxBytes      = 3 << 20
	MaxPorPersona = 200
)

var (
	ErrFormato  = errors.New("no es una imagen JPEG")
	ErrLleno    = errors.New("demasiadas fotos")
	ErrNoExiste = errors.New("no existe")
)

// Repositorio es el puerto de persistencia.
type Repositorio interface {
	// Guardar devuelve ErrLleno si la persona ya tiene max fotos.
	Guardar(ctx context.Context, usuario string, jpeg []byte, max int) (id string, err error)
	// Leer devuelve ErrNoExiste si la foto no es de esa persona.
	Leer(ctx context.Context, usuario, id string) ([]byte, error)
}

type Servicio struct{ Repo Repositorio }

func (s Servicio) Guardar(ctx context.Context, usuario string, b []byte) (string, error) {
	if http.DetectContentType(b) != "image/jpeg" {
		return "", ErrFormato
	}
	return s.Repo.Guardar(ctx, usuario, b, MaxPorPersona)
}

func (s Servicio) Leer(ctx context.Context, usuario, id string) ([]byte, error) {
	return s.Repo.Leer(ctx, usuario, id)
}
