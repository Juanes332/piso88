// Package comidas define el menú de cada día.
package comidas

import (
	"piso88/internal/plataforma/regla"
	"piso88/internal/registros"
)

type Menu struct {
	Dia      string `json:"d"`
	Desayuno string `json:"des"`
	Almuerzo string `json:"alm"`
	Cena     string `json:"cen"`
}

func (m Menu) Validar() error {
	return regla.Todas(regla.Dia("día", m.Dia), regla.Texto("desayuno", m.Desayuno, 500), regla.Texto("almuerzo", m.Almuerzo, 500), regla.Texto("cena", m.Cena, 500))
}

var Tipos = registros.Catalogo{"comida": registros.De[Menu]()}
