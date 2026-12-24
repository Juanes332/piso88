#!/usr/bin/env bash
# Dentro del devcontainer: todas las comprobaciones. Con «rapido», sin construir la imagen ni abrir el navegador.
set -uo pipefail
cd "$(dirname "$0")/.."
salidas=$(mktemp -d)
trap 'rm -rf "$salidas"' EXIT
fallos=0
declare -A tarea
lanzar() { # nombre, carpeta, orden
  (cd "$2" && bash -c "$3") >"$salidas/$1" 2>&1 &
  tarea[$1]=$!
}
recoger() {
  for n in "${!tarea[@]}"; do
    if wait "${tarea[$n]}"; then echo "✔ $n"; else
      fallos=1
      echo "✘ $n"
      tail -60 "$salidas/$n"
    fi
  done
  tarea=()
}
lanzar go backend 'test -z "$(gofmt -l . | tee /dev/stderr)" && go vet ./... && go test ./...'
lanzar tipos frontend 'pnpm tipos'
lanzar unidad frontend 'pnpm test'
lanzar capas frontend 'pnpm capas'
lanzar formato frontend 'pnpm formato:revisar'
recoger
if [ "${1:-}" != rapido ] && [ $fallos = 0 ]; then
  # Los e2e corren contra la imagen que se va a desplegar, no contra el código suelto.
  lanzar imagen . 'docker build --target final -t piso88:prueba .'
  recoger
  if [ $fallos = 0 ]; then
    lanzar e2e frontend 'IMAGEN=piso88:prueba pnpm e2e'
    recoger
  fi
fi
exit $fallos
