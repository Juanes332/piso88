// Package sistema define las brechas semanales cerradas en el juego de rol.
package sistema

import (
	"piso88/internal/plataforma/regla"
	"piso88/internal/registros"
)

type Brecha struct {
	Semana   string  `json:"d"`
	Guardian float64 `json:"b"`
}

func (b Brecha) Validar() error {
	return regla.Todas(regla.Dia("semana", b.Semana), regla.Entre("guardián", b.Guardian, 0, 5))
}

var Tipos = registros.Catalogo{"brecha": registros.De[Brecha]()}
