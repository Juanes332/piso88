---
name: desarrollar
description: Levantar el devcontainer de Piso 88, arrancar API y Vite, saber dónde va cada cosa y pasar las comprobaciones. Úsala antes de cambiar código en este repositorio.
---

# Desarrollar en Piso 88

## Levantar

Desde la carpeta del proyecto, en el anfitrión:

```sh
npx --yes @devcontainers/cli up --workspace-folder .
docker exec -d -u vscode -w /workspace piso88-dev-dev-1 bash -c 'scripts/dev.sh > /tmp/dev.log 2>&1'
docker exec piso88-dev-dev-1 curl -sf --retry 30 --retry-delay 1 --retry-all-errors localhost:5173/api/salud
```

Listo cuando la última orden responde `{"ok":true}`. Se abre en http://localhost:5173. Vite recarga solo; tras cambiar Go hay que parar y volver a lanzar `scripts/dev.sh`:

```sh
docker exec -u vscode piso88-dev-dev-1 pkill -o -f 'bash scripts/dev.sh$'
```

En Git Bash de Windows, antepón `MSYS_NO_PATHCONV=1` a cada `docker exec`.

Desarrollo (`piso88-dev`) y la plataforma en uso (`piso88`, puerto 3000) tienen bases de datos distintas. Prueba siempre en la primera.

## Dónde va cada cosa

Backend, `backend/internal/<negocio>`:

| Pieza | Lugar |
| --- | --- |
| Tipos, reglas y puertos (interfaces) | `<negocio>/<negocio>.go` |
| Postgres | `<negocio>/<negocio>pg` |
| HTTP | `<negocio>/<negocio>http` |
| Quién usa qué | `servidor/servidor.go` |

Frontend, `frontend/src/<negocio>`:

| Pieza | Lugar |
| --- | --- |
| Esquema zod y cálculos puros | `dominio.ts` |
| Reglas que miran el piso entero | `reglas.ts` |
| Puertos | `puertos.ts` |
| HTTP, IndexedDB, localStorage | `infra/` |
| Componentes y hooks | `ui/` |
| Rutas, sin lógica | `src/rutas` |
| Quién usa qué | `src/principal.tsx` |

`pnpm capas` rechaza que el dominio importe React o `infra/`, y los ciclos.

## Cómo se guardan los datos

- Todo lo de una persona son registros `{id, kind, …}` en la tabla `registros` (JSONB). La API recibe lotes en `POST /api/cambios`: el lote entra entero o no entra.
- Un parche cambia solo los campos que trae; `null` en un campo lo borra; `parche: null` borra el registro.
- En el front: `usePiso()` lee y `useCambiar()(cambios, 'Mensaje')` guarda. Se ve al instante, se guarda detrás (`registros/cola.ts`) y sobrevive a recargas y cortes. Con mensaje, ofrece deshacer.
- Experiencia, nivel, rachas, misiones y créditos se calculan siempre. No los guardes.
- Sin registro `cfg` se muestra el piso de ejemplo y no se guarda nada.

## Comprobar

```sh
docker exec -u vscode -w /workspace piso88-dev-dev-1 scripts/revisar.sh rapido   # Go con Testcontainers, tipos, unidad, capas, formato
docker exec -u vscode -w /workspace piso88-dev-dev-1 scripts/revisar.sh          # además construye la imagen y pasa los e2e contra ella
```

Una parte suelta: `docker exec -u vscode -w /workspace/frontend piso88-dev-dev-1 pnpm e2e --grep "copia"`. Los e2e usan la imagen `piso88:latest` salvo que se indique `IMAGEN`. Con `BASE_URL=http://localhost:5173` usan el servidor de desarrollo.

## Migraciones

Añade `backend/migraciones/0000N_nombre.sql` con `-- +goose Up` y `-- +goose Down`. Van dentro del binario y se aplican al arrancar, con un cerrojo para que dos arranques no choquen. No edites una ya publicada.

## Versiones

La versión de Playwright está en `Dockerfile` (`PLAYWRIGHT_VERSION`) y en `frontend/package.json`: deben coincidir. La de pnpm está en `Dockerfile` y en `packageManager`.
