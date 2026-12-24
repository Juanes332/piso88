# Mapa de verificación de Piso 88

Lee esto antes de manejar la plataforma y usa el archivo de lo que cambiaste como receta.

| Archivo | Cubre | Prueba e2e |
| --- | --- | --- |
| [acceso.md](acceso.md) | Cuenta, sesión, contraseña, estreno | `acceso.spec.ts` |
| [captura.md](captura.md) | Escribir una frase y que llegue a su sección | `piso.spec.ts` |
| [guardado.md](guardado.md) | Deshacer, sin conexión, otro dispositivo, copias | `piso.spec.ts` |
| [sistema.md](sistema.md) | Misión, niveles, brecha, tienda | `piso.spec.ts` |
| [sonido-y-enfoque.md](sonido-y-enfoque.md) | Música, canciones propias, temporizador | `piso.spec.ts` (temporizador) |

`recorrido.spec.ts` abre todas las secciones en escritorio y móvil, sin errores y sin desborde.

Sin e2e propio, se comprueban a mano: arrastrar en Semana y Tareas, corregir hábitos en el calendario, fotos de metas y libros, y el cierre de la semana.

## De partida

- Entorno de desarrollo levantado y doctor sano.
- Una cuenta nueva por prueba. Sin registro `cfg` se ven datos de ejemplo y nada se guarda: usa `guardar(page, AJUSTES)` o «Empezar el mío».
- La zona horaria de los e2e es Bogotá. El día del piso es el del navegador, no el del servidor.

## Al informar

Di qué camino hiciste, qué viste y dónde están las capturas. Lo que no pudiste alcanzar se informa como no verificado, con el motivo.
