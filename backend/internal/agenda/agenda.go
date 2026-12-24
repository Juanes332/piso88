// Package agenda define eventos, tareas y el cierre de cada semana.
package agenda

import (
	"piso88/internal/plataforma/regla"
	"piso88/internal/registros"
)

type Subtarea struct {
	Texto string `json:"t"`
	Hecha bool   `json:"ok"`
}

type Entrada struct {
	Clase      string     `json:"type"`
	Texto      string     `json:"t"`
	Dia        string     `json:"d"`
	Hora       string     `json:"h"`
	Minutos    float64    `json:"min"`
	ParaMi     bool       `json:"mio"`
	Hecha      bool       `json:"ok"`
	HechaEl    string     `json:"od"`
	Prioridad  float64    `json:"pr"`
	Repite     string     `json:"rep"`
	Lista      string     `json:"li"`
	Etiquetas  []string   `json:"tags"`
	Notas      string     `json:"nt"`
	Subtareas  []Subtarea `json:"sub"`
	Estado     string     `json:"st"`
	HechaDias  []string   `json:"dn"`
	MinEnfoque float64    `json:"fm"`
	Concierto  bool       `json:"mu"`
}

func (e Entrada) Validar() error {
	return regla.Todas(
		regla.Uno("tipo", e.Clase, "evento", "tarea"),
		regla.Titulo("texto", e.Texto, 400),
		regla.DiaOpcional("día", e.Dia),
		regla.DiaOpcional("día de cierre", e.HechaEl),
		regla.Si(e.Clase == "tarea" || e.Dia != "", "un evento necesita día"),
		regla.Texto("hora", e.Hora, 5),
		regla.Entre("prioridad", e.Prioridad, 0, 3),
		regla.Uno("repetición", e.Repite, "", "dia", "lab", "sem", "mes", "ano"),
		regla.Uno("estado", e.Estado, "", "curso"),
		regla.Texto("notas", e.Notas, 10_000),
	)
}

type Cierre struct {
	Semana string `json:"d"`
	Bien   string `json:"bien"`
	Foco   string `json:"foco"`
}

func (c Cierre) Validar() error {
	return regla.Todas(regla.Dia("semana", c.Semana), regla.Texto("bien", c.Bien, 10_000), regla.Texto("foco", c.Foco, 200))
}

var Tipos = registros.Catalogo{"item": registros.De[Entrada](), "cierre": registros.De[Cierre]()}
