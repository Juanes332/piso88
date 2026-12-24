# Guardado

Lo que se cambia se ve al instante, se guarda detrás, se puede deshacer y no se pierde por un corte ni por cerrar la página.

## Sub-features

- `deshacer` devuelve lo anterior, también lo borrado.
- `sin-conexion` conserva lo pendiente y lo envía al volver.
- `otro-dispositivo` trae los cambios al volver a la pestaña o en 20 segundos.
- `copia` baja todo y lo recupera, también una copia del planner original.

## How to get to it (user POV)

- Aviso inferior, «Deshacer», durante 5 segundos.
- Ajustes: «Copia completa», «Tareas en CSV», «Recuperar una copia».

## Driving it with Playwright

Preconditions: piso estrenado.

- **Deshacer.** Borra una nota, «Deshacer», recarga. Sigue ahí.
- **Corte.** `page.route('**/api/cambios', r => r.abort())`, «Un vaso» dos veces, recarga: se ven 2. Quita la ruta, `guardado(page)`, y `/api/registros` tiene `water: 2`.
- **Otro dispositivo.** Dos páginas del mismo contexto. El cambio de una llega a la otra.
- **Copia.** Bájala en una cuenta y recupérala en otra.
- **Todo junto.** `pnpm e2e --grep "deshacer|conexión|dispositivo|copia"`.

## Gotchas

- Lo pendiente está en `localStorage`, clave `piso88:pendiente:<persona>:<pestaña>`.
- Un cambio que la API rechaza se descarta con un aviso; los demás se guardan.
- La copia no incluye fotos ni canciones subidas.
