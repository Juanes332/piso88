// Package listas define las listas para marcar, como la de la compra.
package listas

import (
	"piso88/internal/plataforma/regla"
	"piso88/internal/registros"
)

type Elemento struct {
	Texto string `json:"t"`
	Hecho bool   `json:"ok"`
}

type Lista struct {
	Nombre    string     `json:"t"`
	Elementos []Elemento `json:"its"`
}

func (l Lista) Validar() error {
	return regla.Todas(regla.Titulo("nombre", l.Nombre, 80), regla.Si(len(l.Elementos) <= 1000, "la lista es demasiado larga"))
}

var Tipos = registros.Catalogo{"chk": registros.De[Lista]()}
