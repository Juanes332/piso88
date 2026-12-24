// Package fotospg guarda las fotos en Postgres.
package fotospg

import (
	"context"
	"errors"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"

	"piso88/internal/fotos"
)

type Repositorio struct{ DB *pgxpool.Pool }

func (r Repositorio) Guardar(ctx context.Context, usuario string, jpeg []byte, max int) (id string, err error) {
	err = r.DB.QueryRow(ctx, `INSERT INTO fotos (usuario_id, jpeg)
		SELECT $1, $2 WHERE (SELECT count(*) FROM fotos WHERE usuario_id = $1) < $3 RETURNING id`, usuario, jpeg, max).Scan(&id)
	if errors.Is(err, pgx.ErrNoRows) {
		err = fotos.ErrLleno
	}
	return id, err
}

func (r Repositorio) Leer(ctx context.Context, usuario, id string) (jpeg []byte, err error) {
	// Se compara como texto para que un id con otra forma sea simplemente "no existe".
	err = r.DB.QueryRow(ctx, `SELECT jpeg FROM fotos WHERE id::text = $2 AND usuario_id = $1`, usuario, id).Scan(&jpeg)
	if errors.Is(err, pgx.ErrNoRows) {
		err = fotos.ErrNoExiste
	}
	return jpeg, err
}
