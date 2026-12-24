// Package web reúne lo que comparten los adaptadores HTTP.
package web

import (
	"context"
	"encoding/json"
	"errors"
	"log/slog"
	"net"
	"net/http"
	"strings"
	"sync"
	"time"

	"golang.org/x/time/rate"
)

// Error es una respuesta que la interfaz sabe mostrar.
type Error struct {
	Estado  int    `json:"-"`
	Codigo  string `json:"codigo"`
	Mensaje string `json:"mensaje"`
}

func (e *Error) Error() string { return e.Mensaje }

func Falla(estado int, codigo, mensaje string) *Error { return &Error{estado, codigo, mensaje} }

// Manejador permite devolver el error en vez de escribirlo en cada rama.
type Manejador func(http.ResponseWriter, *http.Request) error

func (m Manejador) ServeHTTP(w http.ResponseWriter, r *http.Request) {
	err := m(w, r)
	if err == nil {
		return
	}
	var e *Error
	var grande *http.MaxBytesError
	switch {
	case errors.As(err, &e):
	case errors.As(err, &grande):
		e = Falla(http.StatusRequestEntityTooLarge, "muy_grande", "Eso ocupa demasiado")
	case r.Context().Err() != nil:
		return
	default:
		slog.ErrorContext(r.Context(), "petición fallida", "metodo", r.Method, "ruta", r.URL.Path, "error", err)
		e = Falla(http.StatusInternalServerError, "interno", "Algo falló de nuestro lado")
	}
	JSON(w, e.Estado, e)
}

func JSON(w http.ResponseWriter, estado int, v any) {
	w.Header().Set("Content-Type", "application/json; charset=utf-8")
	w.WriteHeader(estado)
	_ = json.NewEncoder(w).Encode(v)
}

func Leer[T any](w http.ResponseWriter, r *http.Request, max int64) (T, error) {
	var v T
	if err := json.NewDecoder(http.MaxBytesReader(w, r.Body, max)).Decode(&v); err != nil {
		var grande *http.MaxBytesError
		if errors.As(err, &grande) {
			return v, err
		}
		return v, Falla(http.StatusBadRequest, "json", "No se entendió la petición")
	}
	return v, nil
}

type claveUsuario struct{}

func ConUsuario(ctx context.Context, id string) context.Context {
	return context.WithValue(ctx, claveUsuario{}, id)
}

// Usuario devuelve quién hace la petición. Solo existe detrás del guardia de sesión.
func Usuario(r *http.Request) string {
	id, ok := r.Context().Value(claveUsuario{}).(string)
	if !ok {
		panic("ruta sin guardia de sesión")
	}
	return id
}

// Seguro añade las cabeceras de seguridad y rechaza escrituras desde otros orígenes.
func Seguro(h http.Handler) http.Handler {
	h = http.NewCrossOriginProtection().Handler(h)
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		c := w.Header()
		c.Set("Content-Security-Policy", "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; media-src blob:; font-src 'self' data:; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'")
		c.Set("X-Content-Type-Options", "nosniff")
		c.Set("Referrer-Policy", "same-origin")
		h.ServeHTTP(w, r)
	})
}

// Limite frena los intentos repetidos desde una misma dirección.
type Limite struct {
	PorMinuto int
	// Proxy indica que hay un proxy propio delante, que añade la dirección real al final de X-Forwarded-For.
	Proxy bool

	mu     sync.Mutex
	vistos map[string]*visto
}

type visto struct {
	*rate.Limiter
	ultimo time.Time
}

func (l *Limite) Envolver(h http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if !l.permite(l.direccion(r)) {
			w.Header().Set("Retry-After", "60")
			JSON(w, http.StatusTooManyRequests, Falla(0, "muchos_intentos", "Demasiados intentos. Espera un minuto."))
			return
		}
		h.ServeHTTP(w, r)
	})
}

func (l *Limite) permite(ip string) bool {
	l.mu.Lock()
	defer l.mu.Unlock()
	ahora := time.Now()
	if l.vistos == nil {
		l.vistos = map[string]*visto{}
	}
	if len(l.vistos) > 10_000 {
		for k, v := range l.vistos {
			if ahora.Sub(v.ultimo) > time.Minute {
				delete(l.vistos, k)
			}
		}
	}
	v := l.vistos[ip]
	if v == nil {
		v = &visto{Limiter: rate.NewLimiter(rate.Limit(float64(l.PorMinuto)/60), l.PorMinuto)}
		l.vistos[ip] = v
	}
	v.ultimo = ahora
	return v.Allow()
}

func (l *Limite) direccion(r *http.Request) string {
	if l.Proxy {
		partes := strings.Split(r.Header.Get("X-Forwarded-For"), ",")
		if ip := strings.TrimSpace(partes[len(partes)-1]); ip != "" {
			return ip
		}
	}
	ip, _, err := net.SplitHostPort(r.RemoteAddr)
	if err != nil {
		return r.RemoteAddr
	}
	return ip
}
