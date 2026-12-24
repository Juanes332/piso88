# Acceso

Una persona crea su cuenta con correo y contraseña, ve un piso de ejemplo, estrena el suyo y puede salir y volver.

## Sub-features

- `crear` abre una cuenta y entra.
- `entrar` y `salir`.
- `destino` devuelve a la sección pedida tras entrar.
- `clave` cambia la contraseña y cierra las otras sesiones.
- `estreno` cambia el ejemplo por un piso propio.

## How to get to it (user POV)

- Cualquier dirección sin sesión lleva a `/entrar`.
- «Quiero mudarme» crea; «Ya vivo aquí» entra.
- Ajustes: «Cambiar contraseña» y «Cerrar sesión».
- Franja superior: «Empezar el mío».

## Driving it with Playwright

Preconditions: ninguna cuenta con ese correo.

- **Destino.** Abre `/metas` sin sesión. La dirección pasa a `/entrar`.
- **Crear.** «Quiero mudarme», `Correo`, `Contraseña` de 10 o más, «Crear mi piso». Vuelve a `/metas` con la franja de ejemplo.
- **Estrenar.** «Empezar el mío», «Empezar». La franja desaparece y en Hoy hay tres bots.
- **Salir.** Ajustes, «Cerrar sesión». Volver a `/` lleva a `/entrar`.
- **Clave mala.** Aparece un aviso con `role="alert"` y no entra.
- **Todo junto.** `pnpm e2e acceso`.

## Gotchas

- La plataforma admite 10 intentos por minuto y dirección. Desarrollo y e2e lo suben con `INTENTOS_POR_MINUTO`.
- «Cerrar sesión» espera si hay cambios por guardar.
