// Package finanzas define movimientos, gastos fijos y metas de ahorro.
package finanzas

import (
	"piso88/internal/plataforma/regla"
	"piso88/internal/registros"
)

const tope = 1e15

type Movimiento struct {
	Dia       string  `json:"d"`
	Categoria string  `json:"c"`
	Monto     float64 `json:"n"`
	Concepto  string  `json:"s"`
}

func (m Movimiento) Validar() error {
	return regla.Todas(
		regla.Dia("día", m.Dia),
		regla.Uno("categoría", m.Categoria, "Ingreso", "Comida", "Casa", "Transporte", "Salud", "Ocio", "Otros"),
		regla.Entre("monto", m.Monto, 0, tope),
		regla.Texto("concepto", m.Concepto, 200),
	)
}

type Fijo struct {
	Nombre   string  `json:"t"`
	Monto    float64 `json:"n"`
	DiaCobro float64 `json:"day"`
}

func (f Fijo) Validar() error {
	return regla.Todas(regla.Titulo("nombre", f.Nombre, 80), regla.Entre("monto", f.Monto, 0, tope), regla.Entre("día de cobro", f.DiaCobro, 1, 31))
}

type Ahorro struct {
	Nombre string  `json:"t"`
	Meta   float64 `json:"n"`
	Lleva  float64 `json:"k"`
}

func (a Ahorro) Validar() error {
	return regla.Todas(regla.Titulo("nombre", a.Nombre, 80), regla.Entre("meta", a.Meta, 0, tope), regla.Entre("lo que llevas", a.Lleva, 0, tope))
}

var Tipos = registros.Catalogo{"gasto": registros.De[Movimiento](), "fijo": registros.De[Fijo](), "ahorro": registros.De[Ahorro]()}
