// Package identidadhttp expone el acceso por HTTP con una cookie de sesión.
package identidadhttp

import (
	"errors"
	"net/http"

	"piso88/internal/identidad"
	"piso88/internal/plataforma/web"
)

const cookie = "piso88_sesion"

type API struct {
	Servicio     *identidad.Servicio
	Limite       *web.Limite
	CookieSegura bool
}

type credenciales struct {
	Email string `json:"email"`
	Clave string `json:"clave"`
}

func (a API) Rutas(m *http.ServeMux) {
	m.Handle("POST /api/registro", a.Limite.Envolver(web.Manejador(a.registrar)))
	m.Handle("POST /api/sesion", a.Limite.Envolver(web.Manejador(a.entrar)))
	m.Handle("DELETE /api/sesion", web.Manejador(a.salir))
	m.Handle("GET /api/yo", web.Manejador(a.yo))
	m.Handle("PUT /api/clave", a.Limite.Envolver(a.Guardia(web.Manejador(a.cambiarClave))))
}

// Guardia deja pasar solo a quien tiene la sesión abierta.
func (a API) Guardia(h http.Handler) http.Handler {
	return web.Manejador(func(w http.ResponseWriter, r *http.Request) error {
		u, err := a.quien(r)
		if err != nil {
			return traducir(err)
		}
		h.ServeHTTP(w, r.WithContext(web.ConUsuario(r.Context(), u.ID)))
		return nil
	})
}

func (a API) quien(r *http.Request) (identidad.Usuario, error) {
	c, err := r.Cookie(cookie)
	if err != nil {
		return identidad.Usuario{}, identidad.ErrSinSesion
	}
	return a.Servicio.Quien(r.Context(), c.Value)
}

func (a API) registrar(w http.ResponseWriter, r *http.Request) error {
	c, err := web.Leer[credenciales](w, r, 4<<10)
	if err != nil {
		return err
	}
	u, s, err := a.Servicio.Registrar(r.Context(), c.Email, c.Clave)
	if err != nil {
		return traducir(err)
	}
	a.poner(w, s)
	web.JSON(w, http.StatusCreated, u)
	return nil
}

func (a API) entrar(w http.ResponseWriter, r *http.Request) error {
	c, err := web.Leer[credenciales](w, r, 4<<10)
	if err != nil {
		return err
	}
	u, s, err := a.Servicio.Entrar(r.Context(), c.Email, c.Clave)
	if err != nil {
		return traducir(err)
	}
	a.poner(w, s)
	web.JSON(w, http.StatusOK, u)
	return nil
}

func (a API) salir(w http.ResponseWriter, r *http.Request) error {
	if c, err := r.Cookie(cookie); err == nil {
		if err := a.Servicio.Salir(r.Context(), c.Value); err != nil {
			return err
		}
	}
	http.SetCookie(w, &http.Cookie{Name: cookie, Path: "/", MaxAge: -1, HttpOnly: true, Secure: a.CookieSegura, SameSite: http.SameSiteLaxMode})
	w.WriteHeader(http.StatusNoContent)
	return nil
}

func (a API) yo(w http.ResponseWriter, r *http.Request) error {
	u, err := a.quien(r)
	if err != nil {
		return traducir(err)
	}
	web.JSON(w, http.StatusOK, u)
	return nil
}

func (a API) cambiarClave(w http.ResponseWriter, r *http.Request) error {
	c, err := web.Leer[struct {
		Actual string `json:"actual"`
		Nueva  string `json:"nueva"`
	}](w, r, 4<<10)
	if err != nil {
		return err
	}
	s, err := a.Servicio.CambiarClave(r.Context(), web.Usuario(r), c.Actual, c.Nueva)
	if errors.Is(err, identidad.ErrCredenciales) {
		return web.Falla(http.StatusUnprocessableEntity, "clave_actual", "La contraseña actual no es esa")
	}
	if err != nil {
		return traducir(err)
	}
	a.poner(w, s)
	w.WriteHeader(http.StatusNoContent)
	return nil
}

func (a API) poner(w http.ResponseWriter, s identidad.Sesion) {
	http.SetCookie(w, &http.Cookie{Name: cookie, Value: s.Token, Path: "/", Expires: s.Caduca, HttpOnly: true, Secure: a.CookieSegura, SameSite: http.SameSiteLaxMode})
}

func traducir(err error) error {
	switch {
	case errors.Is(err, identidad.ErrSinSesion):
		return web.Falla(http.StatusUnauthorized, "sin_sesion", "Entra para continuar")
	case errors.Is(err, identidad.ErrCredenciales):
		return web.Falla(http.StatusUnauthorized, "credenciales", "El correo o la contraseña no coinciden")
	case errors.Is(err, identidad.ErrEmailOcupado):
		return web.Falla(http.StatusConflict, "email_ocupado", "Ya hay una cuenta con ese correo")
	case errors.Is(err, identidad.ErrEmailInvalido):
		return web.Falla(http.StatusUnprocessableEntity, "email_invalido", "Ese correo no parece válido")
	case errors.Is(err, identidad.ErrClaveDebil):
		return web.Falla(http.StatusUnprocessableEntity, "clave_debil", "Usa una contraseña de 10 caracteres o más")
	}
	return err
}
