// Package catalogo junta los tipos que aporta cada módulo de negocio.
package catalogo

import (
	"maps"

	"piso88/internal/agenda"
	"piso88/internal/ajustes"
	"piso88/internal/biblioteca"
	"piso88/internal/comidas"
	"piso88/internal/diario"
	"piso88/internal/finanzas"
	"piso88/internal/habitos"
	"piso88/internal/listas"
	"piso88/internal/metas"
	"piso88/internal/musica"
	"piso88/internal/registros"
	"piso88/internal/sistema"
)

func Nuevo() registros.Catalogo {
	c := registros.Catalogo{}
	for _, tipos := range []registros.Catalogo{
		agenda.Tipos, ajustes.Tipos, biblioteca.Tipos, comidas.Tipos, diario.Tipos, finanzas.Tipos,
		habitos.Tipos, listas.Tipos, metas.Tipos, musica.Tipos, sistema.Tipos,
	} {
		maps.Copy(c, tipos)
	}
	return c
}
