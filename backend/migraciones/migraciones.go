// Package migraciones lleva el esquema de Postgres dentro del binario.
package migraciones

import "embed"

//go:embed *.sql
var SQL embed.FS
