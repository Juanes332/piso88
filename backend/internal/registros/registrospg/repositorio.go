// Package registrospg guarda los registros en Postgres.
package registrospg

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"

	"github.com/jackc/pgerrcode"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgconn"
	"github.com/jackc/pgx/v5/pgxpool"

	"piso88/internal/registros"
)

type Repositorio struct{ DB *pgxpool.Pool }

func (r Repositorio) Listar(ctx context.Context, usuario string) (lista json.RawMessage, revision int64, err error) {
	// Una sola consulta: la lista y la revisión salen de la misma instantánea.
	err = r.DB.QueryRow(ctx, `SELECT u.revision, coalesce(
		(SELECT jsonb_agg(r.datos || jsonb_build_object('id', r.id)) FROM registros r WHERE r.usuario_id = u.id), '[]')
		FROM usuarios u WHERE u.id = $1`, usuario).Scan(&revision, &lista)
	return lista, revision, err
}

func (r Repositorio) Modificar(ctx context.Context, usuario string, ids []string, max int, f func(map[string]registros.Datos) (map[string]registros.Datos, error)) (revision int64, err error) {
	err = pgx.BeginFunc(ctx, r.DB, func(tx pgx.Tx) error {
		if err := tx.QueryRow(ctx, `UPDATE usuarios SET revision = revision + 1 WHERE id = $1 RETURNING revision`, usuario).Scan(&revision); err != nil {
			return err
		}
		filas, err := tx.Query(ctx, `SELECT id, datos FROM registros WHERE usuario_id = $1 AND id = ANY($2)`, usuario, ids)
		if err != nil {
			return err
		}
		actuales := map[string]registros.Datos{}
		var id string
		var datos registros.Datos
		if _, err := pgx.ForEachRow(filas, []any{&id, &datos}, func() error {
			actuales[id], datos = datos, nil
			return nil
		}); err != nil {
			return err
		}
		final, err := f(actuales)
		if err != nil {
			return err
		}
		var lote pgx.Batch
		for id, d := range final {
			if d == nil {
				lote.Queue(`DELETE FROM registros WHERE usuario_id = $1 AND id = $2`, usuario, id)
				continue
			}
			lote.Queue(`INSERT INTO registros (usuario_id, id, datos) VALUES ($1, $2, $3)
				ON CONFLICT (usuario_id, id) DO UPDATE SET datos = excluded.datos`, usuario, id, d)
		}
		if err := tx.SendBatch(ctx, &lote).Close(); err != nil {
			return err
		}
		var total int
		if err := tx.QueryRow(ctx, `SELECT count(*) FROM registros WHERE usuario_id = $1`, usuario).Scan(&total); err != nil {
			return err
		}
		if total > max && crece(actuales, final) {
			return registros.ErrLleno
		}
		return nil
	})
	var pg *pgconn.PgError
	// jsonb no admite el carácter nulo.
	if errors.As(err, &pg) && pg.Code == pgerrcode.UntranslatableCharacter {
		err = fmt.Errorf("%w: %s", registros.ErrInvalido, pg.Message)
	}
	return revision, err
}

// crece permite seguir editando y borrando con el espacio lleno.
func crece(actuales, final map[string]registros.Datos) bool {
	n := 0
	for id, d := range final {
		_, estaba := actuales[id]
		if d != nil && !estaba {
			n++
		} else if d == nil && estaba {
			n--
		}
	}
	return n > 0
}
