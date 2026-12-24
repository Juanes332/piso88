// Package identidadpg guarda cuentas y sesiones en Postgres.
package identidadpg

import (
	"context"
	"errors"
	"time"

	"github.com/jackc/pgerrcode"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgconn"
	"github.com/jackc/pgx/v5/pgxpool"

	"piso88/internal/identidad"
)

type Repositorio struct{ DB *pgxpool.Pool }

func noExiste(err error) error {
	if errors.Is(err, pgx.ErrNoRows) {
		return identidad.ErrNoExiste
	}
	return err
}

func (r Repositorio) Crear(ctx context.Context, email identidad.Email, cifrada string) (identidad.Usuario, error) {
	u := identidad.Usuario{Email: email.String()}
	err := r.DB.QueryRow(ctx, `INSERT INTO usuarios (email, clave) VALUES ($1, $2) RETURNING id`, u.Email, cifrada).Scan(&u.ID)
	var pg *pgconn.PgError
	if errors.As(err, &pg) && pg.Code == pgerrcode.UniqueViolation {
		return u, identidad.ErrEmailOcupado
	}
	return u, err
}

func (r Repositorio) PorEmail(ctx context.Context, email identidad.Email) (u identidad.Usuario, cifrada string, err error) {
	err = r.DB.QueryRow(ctx, `SELECT id, email, clave FROM usuarios WHERE email = $1`, email.String()).Scan(&u.ID, &u.Email, &cifrada)
	return u, cifrada, noExiste(err)
}

func (r Repositorio) Cifrada(ctx context.Context, usuario string) (cifrada string, err error) {
	err = r.DB.QueryRow(ctx, `SELECT clave FROM usuarios WHERE id = $1`, usuario).Scan(&cifrada)
	return cifrada, noExiste(err)
}

func (r Repositorio) CambiarClave(ctx context.Context, usuario, cifrada string) error {
	return pgx.BeginFunc(ctx, r.DB, func(tx pgx.Tx) error {
		if _, err := tx.Exec(ctx, `UPDATE usuarios SET clave = $2 WHERE id = $1`, usuario, cifrada); err != nil {
			return err
		}
		_, err := tx.Exec(ctx, `DELETE FROM sesiones WHERE usuario_id = $1`, usuario)
		return err
	})
}

func (r Repositorio) AbrirSesion(ctx context.Context, usuario string, huella []byte, caduca time.Time) error {
	if _, err := r.DB.Exec(ctx, `DELETE FROM sesiones WHERE caduca < now()`); err != nil {
		return err
	}
	_, err := r.DB.Exec(ctx, `INSERT INTO sesiones (huella, usuario_id, caduca) VALUES ($1, $2, $3)`, huella, usuario, caduca)
	return err
}

func (r Repositorio) PorSesion(ctx context.Context, huella []byte) (u identidad.Usuario, err error) {
	err = r.DB.QueryRow(ctx, `SELECT u.id, u.email FROM sesiones s JOIN usuarios u ON u.id = s.usuario_id
		WHERE s.huella = $1 AND s.caduca > now()`, huella).Scan(&u.ID, &u.Email)
	return u, noExiste(err)
}

func (r Repositorio) CerrarSesion(ctx context.Context, huella []byte) error {
	_, err := r.DB.Exec(ctx, `DELETE FROM sesiones WHERE huella = $1`, huella)
	return err
}
