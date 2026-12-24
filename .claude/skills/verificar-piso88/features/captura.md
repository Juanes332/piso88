# Captura rápida

Una frase escrita en Hoy se entiende y se guarda donde toca: tarea, evento, gasto, páginas, canción, práctica o nota.

## Sub-features

- `vista-previa` dice qué se entendió antes de guardar.
- `agenda` reconoce día, hora, `!alta`, `#etiqueta` y «cada lunes».
- `otras` reconoce gastos, lectura, música, práctica y notas.

## How to get to it (user POV)

- Hoy, campo «Sácalo de la cabeza».
- Tareas, campo «Tarea rápida» (solo tareas y eventos).

## Driving it with Playwright

Preconditions: piso estrenado y un libro en curso.

- **Gasto.** `gasté 20 mil en almuerzo` y Enter. En `/gastos` aparece «Almuerzo».
- **Lectura.** `leí 12 páginas`. El libro avanza 12 en `/biblioteca`.
- **Nota.** `nota: domingos sin planes`. Aparece en `/diario`.
- **Tarea.** `Llamar al banco hoy !alta`. Aparece en «Tu día» con borde rojo.
- **Todo junto.** `pnpm e2e --grep "cabeza"`.

## Gotchas

- Sin libro en curso, la lectura avisa y no borra la frase.
- «A las 3» sin más es de la tarde.
- Las frases posibles están en `src/captura/dominio.test.ts`. Añade ahí la que falle.
