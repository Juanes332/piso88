# Sonido y enfoque

Estaciones que se componen solas, ambientes, metrónomo, canciones propias y un temporizador que sigue aunque se cambie de sección.

## Sub-features

- `estaciones` y `ambientes` siguen sonando al navegar.
- `canciones` subidas se quedan en el navegador, por persona.
- `temporizador` anota los minutos una sola vez al terminar.

## How to get to it (user POV)

- Música: Registro, Sonando, Colección, Practicar.
- El tocadiscos del apartamento en Hoy.
- Enfoque, o «Enfocar» en una tarea.

## Driving it with Playwright

Preconditions: piso estrenado.

- **Temporizador.** `page.clock.install()`, «Despegar» en `/enfoque`, ve a `/metas`, `page.clock.fastForward('26:00')`. Sale el aviso y el día tiene 25 minutos.
- **Sonido.** En `/musica`, parte «Sonando», pulsa reproducir y cambia de sección. Aparece `#mini`.
- **Todo junto.** `pnpm e2e --grep "enfoque"`.

## Gotchas

- El navegador solo deja sonar tras un toque.
- Que haya señal no dice cómo suena. Eso lo juzga una persona.
- Las canciones y el temporizador no viajan a otros dispositivos ni van en la copia.
