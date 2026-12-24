---
name: verificar-piso88
description: Manejar Piso 88 en un navegador real como lo haría una persona y dejar pruebas de que un cambio funciona. Úsala tras cambiar cualquier pantalla, la API o el guardado, y antes de decir que algo está hecho.
---

# Verificar Piso 88

Se verifica contra el entorno de desarrollo, nunca contra la plataforma en uso (puerto 3000): crearías cuentas en la base real.

Las órdenes van en el anfitrión. En Git Bash de Windows, antepón `MSYS_NO_PATHCONV=1`.

## Levantar

Sigue «Levantar» de la skill `desarrollar`. Si ya hay un `scripts/dev.sh` en marcha, úsalo y no lo pares al terminar.

## Doctor

```sh
docker exec piso88-dev-dev-1 bash -c 'curl -s localhost:5173/api/salud; echo; ps aux | grep -E "[v]ite.js --host|/[p]iso88$" | wc -l'
```

Sano es `{"ok":true}` y al menos 2. Si no, mira `/tmp/dev.log` en el contenedor.

## Manejar

Una pantalla, con cuenta propia y a cualquier ancho:

```sh
docker exec -u vscode -w /workspace/frontend piso88-dev-dev-1 \
  node e2e/mirar.mjs /gastos /tmp/gastos.png verifica-1@ejemplo.com 390
```

Argumentos: ruta, salida, correo (crea la cuenta o entra), ancho y, si se quiere, un selector al que bajar. Imprime los errores de consola. Las escenas animadas solo se pintan a la vista: para verlas, pasa el selector (`#gate`, `#glb`).

Un flujo: escribe una prueba en `frontend/e2e/*.spec.ts` con `cuenta`, `guardar` y `guardado` de `e2e/apoyo.ts`, y córrela contra desarrollo:

```sh
docker exec -u vscode -w /workspace/frontend -e BASE_URL=http://localhost:5173 piso88-dev-dev-1 \
  pnpm e2e --grep "nombre de la prueba"
```

Prefiere nombres accesibles (`getByRole`, `getByLabel`) a selectores. Usa `exact: true` en «Un vaso»: también existe «Quitar un vaso».

## Pruebas válidas

- Haz el camino de la persona, no llames a la API para el paso que verificas. La API sirve para preparar el estado.
- Tras guardar, espera `guardado(page)` y recarga. Lo que se ve antes puede ser solo la versión optimista.
- Mira a 1280 y a 390 de ancho, sin errores en consola.
- Guarda la captura del antes y del después: `docker cp piso88-dev-dev-1:/tmp/gastos.png <carpeta>`. Las trazas de una prueba fallida quedan en `frontend/node_modules/.cache/e2e` del contenedor.

## Limpiar

Para solo lo que levantaste (`desarrollar`, «Levantar»). Las cuentas de prueba viven en la base de desarrollo y no estorban. Copia las capturas antes de quitar el contenedor.

## Mapa

`features/README.md` lista qué puede hacer una persona y cómo comprobarlo.
