// Package biblioteca define los libros y su avance de lectura.
package biblioteca

import (
	"piso88/internal/plataforma/regla"
	"piso88/internal/registros"
)

type Libro struct {
	Titulo    string  `json:"t"`
	Autor     string  `json:"a"`
	Paginas   float64 `json:"p"`
	Leidas    float64 `json:"r"`
	Estado    string  `json:"st"`
	Nota      float64 `json:"ra"`
	Genero    string  `json:"g"`
	Color     float64 `json:"c"`
	Foto      string  `json:"ph"`
	Citas     string  `json:"ci"`
	Opinion   string  `json:"nt"`
	Terminado string  `json:"end"`
	Abierto   float64 `json:"u"`
}

func (l Libro) Validar() error {
	return regla.Todas(
		regla.Titulo("título", l.Titulo, 200),
		regla.Texto("autor", l.Autor, 200),
		regla.Entre("páginas", l.Paginas, 1, 99_999),
		regla.Entre("páginas leídas", l.Leidas, 0, l.Paginas),
		regla.Uno("estado", l.Estado, "", "quiero", "leyendo", "fin", "pausa"),
		regla.Entre("nota", l.Nota, 0, 5),
		regla.DiaOpcional("fecha de fin", l.Terminado),
		regla.Texto("citas", l.Citas, 50_000),
		regla.Texto("opinión", l.Opinion, 50_000),
	)
}

var Tipos = registros.Catalogo{"libro": registros.De[Libro]()}
