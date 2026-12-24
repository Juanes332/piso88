-- +goose Up
CREATE TABLE usuarios (
  id uuid PRIMARY KEY DEFAULT uuidv7(),
  email text NOT NULL UNIQUE CHECK (email = lower(email)),
  clave text NOT NULL,
  -- Sube con cada lote de cambios. Su bloqueo de fila pone en serie los lotes de una misma persona.
  revision bigint NOT NULL DEFAULT 0,
  creado timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE sesiones (
  huella bytea PRIMARY KEY,
  usuario_id uuid NOT NULL REFERENCES usuarios ON DELETE CASCADE,
  caduca timestamptz NOT NULL
);
CREATE INDEX ON sesiones (usuario_id);
CREATE INDEX ON sesiones (caduca);

CREATE TABLE registros (
  usuario_id uuid NOT NULL REFERENCES usuarios ON DELETE CASCADE,
  id text NOT NULL,
  tipo text NOT NULL GENERATED ALWAYS AS (datos ->> 'kind') STORED,
  datos jsonb NOT NULL,
  PRIMARY KEY (usuario_id, id)
);

CREATE TABLE fotos (
  id uuid PRIMARY KEY DEFAULT uuidv7(),
  usuario_id uuid NOT NULL REFERENCES usuarios ON DELETE CASCADE,
  jpeg bytea NOT NULL,
  creado timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX ON fotos (usuario_id);

-- +goose Down
DROP TABLE fotos, registros, sesiones, usuarios;
