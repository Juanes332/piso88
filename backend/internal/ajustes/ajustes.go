// Package ajustes define las preferencias de cada persona y lo que compró para su apartamento.
package ajustes

import (
	"piso88/internal/plataforma/regla"
	"piso88/internal/registros"
)

type Ajustes struct {
	Nombre      string             `json:"name"`
	Moneda      string             `json:"cur"`
	Presupuesto float64            `json:"budget"`
	Ambiente    string             `json:"amb"`
	Acento      string             `json:"acc"`
	MetaLibros  float64            `json:"bg"`
	Inventario  []string           `json:"inv"`
	Puntos      map[string]float64 `json:"pt"`
}

func (a Ajustes) Validar() error {
	return regla.Todas(
		regla.Texto("nombre", a.Nombre, 60),
		regla.Texto("moneda", a.Moneda, 3),
		regla.Entre("presupuesto", a.Presupuesto, 0, 1e15),
		regla.Entre("meta de libros", a.MetaLibros, 0, 1000),
	)
}

var Tipos = registros.Catalogo{"cfg": registros.De[Ajustes]()}
