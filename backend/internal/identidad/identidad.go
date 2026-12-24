// Package identidad decide quién puede entrar en cada apartamento.
package identidad

import (
	"context"
	"crypto/rand"
	"crypto/sha256"
	"encoding/base64"
	"errors"
	"net/mail"
	"strings"
	"time"
	"unicode/utf8"
)

var (
	ErrEmailInvalido = errors.New("email inválido")
	ErrClaveDebil    = errors.New("clave débil")
	ErrEmailOcupado  = errors.New("email ocupado")
	ErrCredenciales  = errors.New("credenciales incorrectas")
	ErrSinSesion     = errors.New("sin sesión")
	ErrNoExiste      = errors.New("no existe")
)

const DuracionSesion = 30 * 24 * time.Hour

type Usuario struct {
	ID    string `json:"id"`
	Email string `json:"email"`
}

type Sesion struct {
	Token  string
	Caduca time.Time
}

// Email ya normalizado. Solo sale de NuevoEmail.
type Email struct{ valor string }

func (e Email) String() string { return e.valor }

func NuevoEmail(s string) (Email, error) {
	s = strings.ToLower(strings.TrimSpace(s))
	d, err := mail.ParseAddress(s)
	if err != nil || d.Address != s || len(s) > 254 {
		return Email{}, ErrEmailInvalido
	}
	return Email{s}, nil
}

func validarClave(c string) error {
	if utf8.RuneCountInString(c) < 10 || len(c) > 200 {
		return ErrClaveDebil
	}
	return nil
}

// Repositorio es el puerto de persistencia.
type Repositorio interface {
	// Crear devuelve ErrEmailOcupado si ya hay una cuenta con ese correo.
	Crear(ctx context.Context, email Email, cifrada string) (Usuario, error)
	// PorEmail y Cifrada devuelven ErrNoExiste si no hay cuenta.
	PorEmail(ctx context.Context, email Email) (Usuario, string, error)
	Cifrada(ctx context.Context, usuario string) (string, error)
	// CambiarClave cierra además todas las sesiones de la cuenta.
	CambiarClave(ctx context.Context, usuario, cifrada string) error
	AbrirSesion(ctx context.Context, usuario string, huella []byte, caduca time.Time) error
	// PorSesion devuelve ErrNoExiste si la huella no existe o ya caducó.
	PorSesion(ctx context.Context, huella []byte) (Usuario, error)
	CerrarSesion(ctx context.Context, huella []byte) error
}

type Cifrador interface {
	Cifrar(clave string) (string, error)
	Coincide(clave, cifrada string) bool
}

type Servicio struct {
	repo     Repositorio
	cifrador Cifrador
	// Se compara contra esto cuando el correo no existe, para tardar lo mismo.
	senuelo string
}

func Nuevo(repo Repositorio, c Cifrador) (*Servicio, error) {
	senuelo, err := c.Cifrar(rand.Text())
	if err != nil {
		return nil, err
	}
	return &Servicio{repo, c, senuelo}, nil
}

func (s *Servicio) Registrar(ctx context.Context, email, clave string) (Usuario, Sesion, error) {
	e, err := NuevoEmail(email)
	if err != nil {
		return Usuario{}, Sesion{}, err
	}
	if err := validarClave(clave); err != nil {
		return Usuario{}, Sesion{}, err
	}
	cifrada, err := s.cifrador.Cifrar(clave)
	if err != nil {
		return Usuario{}, Sesion{}, err
	}
	u, err := s.repo.Crear(ctx, e, cifrada)
	if err != nil {
		return Usuario{}, Sesion{}, err
	}
	ses, err := s.abrir(ctx, u.ID)
	return u, ses, err
}

func (s *Servicio) Entrar(ctx context.Context, email, clave string) (Usuario, Sesion, error) {
	e, err := NuevoEmail(email)
	if err != nil {
		return Usuario{}, Sesion{}, ErrCredenciales
	}
	u, cifrada, err := s.repo.PorEmail(ctx, e)
	if errors.Is(err, ErrNoExiste) {
		s.cifrador.Coincide(clave, s.senuelo)
		return Usuario{}, Sesion{}, ErrCredenciales
	}
	if err != nil {
		return Usuario{}, Sesion{}, err
	}
	if !s.cifrador.Coincide(clave, cifrada) {
		return Usuario{}, Sesion{}, ErrCredenciales
	}
	ses, err := s.abrir(ctx, u.ID)
	return u, ses, err
}

func (s *Servicio) CambiarClave(ctx context.Context, usuario, actual, nueva string) (Sesion, error) {
	cifrada, err := s.repo.Cifrada(ctx, usuario)
	if err != nil {
		return Sesion{}, err
	}
	if !s.cifrador.Coincide(actual, cifrada) {
		return Sesion{}, ErrCredenciales
	}
	if err := validarClave(nueva); err != nil {
		return Sesion{}, err
	}
	if cifrada, err = s.cifrador.Cifrar(nueva); err != nil {
		return Sesion{}, err
	}
	if err := s.repo.CambiarClave(ctx, usuario, cifrada); err != nil {
		return Sesion{}, err
	}
	return s.abrir(ctx, usuario)
}

func (s *Servicio) Quien(ctx context.Context, token string) (Usuario, error) {
	u, err := s.repo.PorSesion(ctx, huella(token))
	if errors.Is(err, ErrNoExiste) {
		return Usuario{}, ErrSinSesion
	}
	return u, err
}

func (s *Servicio) Salir(ctx context.Context, token string) error {
	return s.repo.CerrarSesion(ctx, huella(token))
}

func (s *Servicio) abrir(ctx context.Context, usuario string) (Sesion, error) {
	b := make([]byte, 32)
	rand.Read(b)
	ses := Sesion{base64.RawURLEncoding.EncodeToString(b), time.Now().Add(DuracionSesion)}
	return ses, s.repo.AbrirSesion(ctx, usuario, huella(ses.Token), ses.Caduca)
}

// En la base solo queda la huella: leerla no permite suplantar a nadie.
func huella(token string) []byte {
	h := sha256.Sum256([]byte(token))
	return h[:]
}
