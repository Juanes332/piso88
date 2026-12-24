// Package habitos define los hábitos y el bot que acompaña a cada uno.
package habitos

import (
	"piso88/internal/plataforma/regla"
	"piso88/internal/registros"
)

type Habito struct {
	Nombre string  `json:"n"`
	Bot    string  `json:"c"`
	Meta   float64 `json:"g"`
	Unidad string  `json:"u"`
	Orden  float64 `json:"o"`
	// Dias de la semana en que toca, con domingo = 0. Vacío significa todos.
	Dias []int `json:"dy"`
}

func (h Habito) Validar() error {
	errs := []error{
		regla.Titulo("nombre", h.Nombre, 80),
		regla.Texto("unidad", h.Unidad, 20),
		regla.Entre("meta", h.Meta, 0, 9999),
	}
	for _, d := range h.Dias {
		errs = append(errs, regla.Entre("día", float64(d), 0, 6))
	}
	return regla.Todas(errs...)
}

var Tipos = registros.Catalogo{"hab": registros.De[Habito]()}
