# Piso 88

Planner personal con login. Front en React + TanStack, API en Go, datos en Postgres.

- Todo corre en Docker. En el anfitrión no se ejecutan `go`, `pnpm`, `node` ni pruebas: solo `docker` y la edición de archivos.
- Las carpetas se llaman como el negocio (`agenda`, `finanzas`, `habitos`…). El dominio no conoce a nadie; los adaptadores dependen de él. Se componen en `backend/internal/servidor` y `frontend/src/principal.tsx`.
- Antes de dar algo por hecho: `docker exec -u vscode -w /workspace piso88-dev-dev-1 scripts/revisar.sh`.

Skills del proyecto: `desarrollar`, `agregar-registro`, `verificar-piso88`, `operar`.
