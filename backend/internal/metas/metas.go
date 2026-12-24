// Package metas define lo que cada persona quiere lograr y su siguiente paso.
package metas

import (
	"piso88/internal/plataforma/regla"
	"piso88/internal/registros"
)

type Meta struct {
	Titulo string  `json:"t"`
	Paso   string  `json:"x"`
	Escena string  `json:"e"`
	Pasos  float64 `json:"k"`
	Foto   string  `json:"ph"`
}

func (m Meta) Validar() error {
	return regla.Todas(regla.Titulo("título", m.Titulo, 200), regla.Texto("paso", m.Paso, 200), regla.Entre("pasos", m.Pasos, 0, 1e6))
}

var Tipos = registros.Catalogo{"meta": registros.De[Meta]()}
