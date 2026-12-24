# El Sistema

Lo que se hace en el piso da experiencia, niveles, una misión diaria, una brecha semanal con guardián y créditos para la tienda.

## Sub-features

- `mision` cambia cada día y se cobra una vez.
- `nivel` se anuncia al subir y da tres puntos de atributo.
- `brecha` se cierra cuando el guardián se queda sin energía.
- `tienda` pone lo comprado en el apartamento de Hoy.

## How to get to it (user POV)

- Hoy, tarjeta «Misión diaria».
- Sección Sistema.

## Driving it with Playwright

Preconditions: piso estrenado.

- **Misión.** Cumple lo que pide la tarjeta. «Abrir recompensa» se activa; al pulsarla queda «Recompensa recibida.» y suben los créditos (`#crd`).
- **Brecha.** Con `guardar`, pon `foc: 1200` en el día de hoy, sin hábitos. En Sistema aparece «Cerrar la brecha»; al pulsarla, el guardián pasa a «Tus ecos».
- **Tienda.** Con créditos, compra un artículo. Hoy lo dibuja.
- **Todo junto.** `pnpm e2e --grep "misión"`.

## Gotchas

- La misión depende de la fecha, y tras un día en blanco es más corta. Lee la tarjeta, no supongas los objetivos.
- Todo se calcula de los registros. Si un número está mal, el fallo está en `src/sistema/reglas.ts` o en el registro de origen.
- Un salto de 400 XP o más no se celebra: viene de una copia, no de un toque.
