// Package musica define escuchas, discoteca, playlists y sesiones de práctica.
package musica

import (
	"strings"

	"piso88/internal/plataforma/regla"
	"piso88/internal/registros"
)

func enlace(s string) error {
	return regla.Si(s == "" || strings.HasPrefix(strings.ToLower(s), "https://"), "el enlace debe empezar por https://")
}

type Escucha struct {
	Dia     string  `json:"d"`
	Momento float64 `json:"ts"`
	Titulo  string  `json:"t"`
	Artista string  `json:"a"`
	Animo   float64 `json:"m"`
}

func (e Escucha) Validar() error {
	return regla.Todas(regla.Dia("día", e.Dia), regla.Titulo("título", e.Titulo, 200), regla.Texto("artista", e.Artista, 200), regla.Entre("ánimo", e.Animo, 0, 4))
}

type Disco struct {
	Titulo  string  `json:"t"`
	Artista string  `json:"a"`
	Clase   string  `json:"ty"`
	Estado  float64 `json:"st"`
	Nota    float64 `json:"r"`
	Genero  string  `json:"g"`
	Enlace  string  `json:"l"`
	Sentir  string  `json:"nt"`
}

func (d Disco) Validar() error {
	return regla.Todas(
		regla.Titulo("título", d.Titulo, 200), regla.Texto("artista", d.Artista, 200),
		regla.Entre("estado", d.Estado, 0, 2), regla.Entre("nota", d.Nota, 0, 5),
		enlace(d.Enlace), regla.Texto("nota escrita", d.Sentir, 10_000),
	)
}

type Playlist struct {
	Nombre    string `json:"t"`
	Momento   string `json:"mo"`
	Canciones string `json:"so"`
	Enlace    string `json:"l"`
}

func (p Playlist) Validar() error {
	return regla.Todas(regla.Titulo("nombre", p.Nombre, 200), regla.Texto("canciones", p.Canciones, 50_000), enlace(p.Enlace))
}

type Practica struct {
	Dia         string  `json:"d"`
	Instrumento string  `json:"ins"`
	Minutos     float64 `json:"min"`
	Notas       string  `json:"nt"`
}

func (p Practica) Validar() error {
	return regla.Todas(regla.Dia("día", p.Dia), regla.Titulo("instrumento", p.Instrumento, 80), regla.Entre("minutos", p.Minutos, 0, 1440), regla.Texto("notas", p.Notas, 1000))
}

var Tipos = registros.Catalogo{
	"esc": registros.De[Escucha](), "disco": registros.De[Disco](),
	"plist": registros.De[Playlist](), "prac": registros.De[Practica](),
}
