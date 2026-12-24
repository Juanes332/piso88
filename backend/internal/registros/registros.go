// Package registros sincroniza lo que cada persona anota: aplica lotes de cambios de una sola vez.
//
// No conoce hábitos ni gastos. Cada módulo de negocio le entrega el Esquema de sus tipos.
package registros

import (
	"bytes"
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"maps"
	"regexp"
)

const (
	MaxPorLote    = 500
	MaxPorPersona = 20_000
)

var (
	ErrInvalido = errors.New("cambio inválido")
	ErrLleno    = errors.New("espacio lleno")
)

var formaID = regexp.MustCompile(`^[\w-]{1,80}$`)

// Datos son los campos de un registro. Un registro guardado nunca contiene null.
type Datos map[string]json.RawMessage

// Cambio es un parche campo a campo. Parche nil borra el registro.
type Cambio struct {
	ID     string `json:"id"`
	Parche Datos  `json:"parche"`
}

// Esquema comprueba que los datos completos de un tipo cumplen sus reglas.
type Esquema func(json.RawMessage) error

// De crea el Esquema de un tipo de negocio.
func De[T interface{ Validar() error }]() Esquema {
	return func(b json.RawMessage) error {
		var v T
		if err := json.Unmarshal(b, &v); err != nil {
			return err
		}
		return v.Validar()
	}
}

type Catalogo map[string]Esquema

// Repositorio es el puerto de persistencia.
type Repositorio interface {
	// Listar devuelve la lista JSON de registros y la revisión a la que corresponde.
	Listar(ctx context.Context, usuario string) (lista json.RawMessage, revision int64, err error)
	// Modificar entrega a f los registros actuales de ids y guarda su resultado, donde nil borra.
	// Todo ocurre en una transacción, y los lotes de una misma persona van en serie.
	// Devuelve ErrLleno si se superan max registros.
	Modificar(ctx context.Context, usuario string, ids []string, max int, f func(map[string]Datos) (map[string]Datos, error)) (revision int64, err error)
}

type Servicio struct {
	Repo     Repositorio
	Catalogo Catalogo
}

func (s Servicio) Listar(ctx context.Context, usuario string) (json.RawMessage, int64, error) {
	return s.Repo.Listar(ctx, usuario)
}

func (s Servicio) Aplicar(ctx context.Context, usuario string, cambios []Cambio) (int64, error) {
	if len(cambios) == 0 || len(cambios) > MaxPorLote {
		return 0, fmt.Errorf("%w: un lote lleva entre 1 y %d cambios", ErrInvalido, MaxPorLote)
	}
	ids := make([]string, len(cambios))
	for i, c := range cambios {
		if !formaID.MatchString(c.ID) {
			return 0, fmt.Errorf("%w: id %q", ErrInvalido, c.ID)
		}
		ids[i] = c.ID
	}
	return s.Repo.Modificar(ctx, usuario, ids, MaxPorPersona, func(actuales map[string]Datos) (map[string]Datos, error) {
		return s.Catalogo.Fundir(actuales, cambios)
	})
}

// Fundir calcula cómo quedan los registros tras los cambios. Es idempotente: repetir un lote no altera nada.
func (c Catalogo) Fundir(actuales map[string]Datos, cambios []Cambio) (map[string]Datos, error) {
	final := make(map[string]Datos, len(cambios))
	for _, cambio := range cambios {
		if cambio.Parche == nil {
			final[cambio.ID] = nil
			continue
		}
		base, tocado := final[cambio.ID]
		if !tocado {
			base = actuales[cambio.ID]
		}
		d := maps.Clone(base)
		if d == nil {
			d = Datos{}
		}
		for campo, v := range cambio.Parche {
			switch {
			case campo == "id":
			case campo == "kind" && base != nil && !bytes.Equal(v, base["kind"]):
				return nil, fmt.Errorf("%w: %s no puede cambiar de tipo", ErrInvalido, cambio.ID)
			case bytes.Equal(v, []byte("null")):
				delete(d, campo)
			default:
				d[campo] = v
			}
		}
		if err := c.validar(d); err != nil {
			return nil, fmt.Errorf("%w: %s: %w", ErrInvalido, cambio.ID, err)
		}
		final[cambio.ID] = d
	}
	return final, nil
}

func (c Catalogo) validar(d Datos) error {
	var tipo string
	if err := json.Unmarshal(d["kind"], &tipo); err != nil {
		return errors.New("falta kind")
	}
	esquema, ok := c[tipo]
	if !ok {
		return fmt.Errorf("tipo %q desconocido", tipo)
	}
	b, err := json.Marshal(d)
	if err != nil {
		return err
	}
	return esquema(b)
}
