#!/usr/bin/env bash
# Dentro del devcontainer: levanta la API y Vite. Ctrl+C para los dos.
set -euo pipefail
cd "$(dirname "$0")/.."
bin=$(mktemp -d)
trap 'kill $(jobs -p) 2>/dev/null || true; rm -rf "$bin"' EXIT
trap exit INT TERM
(cd backend && go build -o "$bin/piso88" ./cmd/piso88)
"$bin/piso88" &
(cd frontend && exec node_modules/.bin/vite --host) &
wait -n
