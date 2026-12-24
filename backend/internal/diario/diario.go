// Package diario define lo que pasó cada día y las notas sueltas.
package diario

import (
	"encoding/json"
	"errors"
	"strings"

	"piso88/internal/plataforma/regla"
	"piso88/internal/registros"
)

type Cancion struct {
	Titulo  string `json:"t"`
	Artista string `json:"a"`
	Enlace  string `json:"l"`
}

type Dia struct {
	Fecha    string   `json:"d"`
	Vasos    float64  `json:"water"`
	Animo    *float64 `json:"mood"`
	Sueno    float64  `json:"sleep"`
	Texto    string   `json:"note"`
	Gratitud string   `json:"gr"`
	Enfoque  float64  `json:"foc"`
	Paginas  float64  `json:"pg"`
	Mision   bool     `json:"mz"`
	Cancion  *Cancion `json:"so"`
	// Habitos lleva el avance de cada hábito. En el JSON son claves h_<id>.
	Habitos map[string]float64 `json:"-"`
}

func (d *Dia) UnmarshalJSON(b []byte) error {
	type plano Dia
	if err := json.Unmarshal(b, (*plano)(d)); err != nil {
		return err
	}
	var crudo map[string]json.RawMessage
	if err := json.Unmarshal(b, &crudo); err != nil {
		return err
	}
	d.Habitos = map[string]float64{}
	for k, v := range crudo {
		if id, ok := strings.CutPrefix(k, "h_"); ok {
			var n float64
			if json.Unmarshal(v, &n) != nil || n < 0 {
				return errors.New("avance de hábito inválido")
			}
			d.Habitos[id] = n
		}
	}
	return nil
}

func (d Dia) Validar() error {
	animo := 0.0
	if d.Animo != nil {
		animo = *d.Animo
	}
	return regla.Todas(
		regla.Dia("fecha", d.Fecha),
		regla.Entre("vasos", d.Vasos, 0, 100),
		regla.Entre("ánimo", animo, 0, 4),
		regla.Entre("sueño", d.Sueno, 0, 24),
		regla.Entre("enfoque", d.Enfoque, 0, 1440),
		regla.Entre("páginas", d.Paginas, 0, 99_999),
		regla.Texto("texto", d.Texto, 50_000),
		regla.Texto("gratitud", d.Gratitud, 10_000),
	)
}

type Nota struct {
	Texto string `json:"t"`
}

func (n Nota) Validar() error { return regla.Titulo("texto", n.Texto, 50_000) }

var Tipos = registros.Catalogo{"dia": registros.De[Dia](), "nota": registros.De[Nota]()}
