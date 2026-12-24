// Package regla tiene las comprobaciones que comparten los módulos de negocio.
package regla

import (
	"errors"
	"fmt"
	"slices"
	"time"
	"unicode/utf8"
)

// Todas devuelve juntos los fallos encontrados.
func Todas(errs ...error) error { return errors.Join(errs...) }

func Si(ok bool, mensaje string) error {
	if ok {
		return nil
	}
	return errors.New(mensaje)
}

func Texto(campo, s string, max int) error {
	return Si(utf8.RuneCountInString(s) <= max, fmt.Sprintf("%s supera %d caracteres", campo, max))
}

func Titulo(campo, s string, max int) error {
	if s == "" {
		return fmt.Errorf("falta %s", campo)
	}
	return Texto(campo, s, max)
}

func Dia(campo, s string) error {
	_, err := time.Parse(time.DateOnly, s)
	return Si(err == nil, campo+" no es una fecha")
}

func DiaOpcional(campo, s string) error {
	if s == "" {
		return nil
	}
	return Dia(campo, s)
}

func Entre(campo string, n, min, max float64) error {
	return Si(n >= min && n <= max, fmt.Sprintf("%s debe estar entre %v y %v", campo, min, max))
}

func Uno(campo, s string, opciones ...string) error {
	return Si(slices.Contains(opciones, s), fmt.Sprintf("%s no admite %q", campo, s))
}
