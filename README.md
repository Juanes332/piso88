<div align="center">

<img src="frontend/public/marca.svg" width="96" alt="">

# Piso 88

**Tu vida, organizada desde un apartamento cyberpunk en pixel art.**

Hábitos, tareas, gastos, lecturas, música y enfoque en un solo lugar,<br>
unidos por un sistema de rangos, misiones y guardianes.

![React 19](https://img.shields.io/badge/React_19-14132b?style=for-the-badge&logo=react&logoColor=4fc4c0)
![TanStack](https://img.shields.io/badge/TanStack-14132b?style=for-the-badge&logo=tanstack&logoColor=ffc27a)
![Go 1.27](https://img.shields.io/badge/Go_1.27-14132b?style=for-the-badge&logo=go&logoColor=4fc4c0)
![Postgres 18](https://img.shields.io/badge/Postgres_18-14132b?style=for-the-badge&logo=postgresql&logoColor=6aa9f0)
![Docker](https://img.shields.io/badge/Docker-14132b?style=for-the-badge&logo=docker&logoColor=a98cf0)

<img src="docs/capturas/hoy.png" width="100%" alt="Pantalla Hoy: una persona trabaja frente a una ventana con la ciudad de noche, y cada hábito es un bot en la habitación">

</div>

## El recorrido

Cada hábito es un bot que se enciende al cumplirlo. Cada tarea cerrada, página leída o minuto de enfoque da experiencia.

| Sistema: rango, misión diaria y atributos | Hábitos: bots que evolucionan con la constancia |
| :---: | :---: |
| ![Sistema](docs/capturas/sistema.png) | ![Hábitos](docs/capturas/habitos.png) |
| **Música: estaciones que se componen solas** | **Enfoque: un viaje en auto volador** |
| ![Música](docs/capturas/musica.png) | ![Enfoque](docs/capturas/enfoque.png) |
| **Gastos: una bóveda que se vacía o se llena** | **Biblioteca: meta anual y lecturas en curso** |
| ![Gastos](docs/capturas/gastos.png) | ![Biblioteca](docs/capturas/biblioteca.png) |
| **Semana: arrastra y mira tu tiempo libre** | **Metas: un paso pequeño cada vez** |
| ![Semana](docs/capturas/semana.png) | ![Metas](docs/capturas/metas.png) |

<div align="center">

**También en el teléfono**

<img src="docs/capturas/movil-hoy.png" width="30%" alt="Hoy en el móvil"> <img src="docs/capturas/movil-habitos.png" width="30%" alt="Hábitos en el móvil"> <img src="docs/capturas/movil-enfoque.png" width="30%" alt="Enfoque en el móvil">

<sub>Las capturas usan los datos de ejemplo de la aplicación.</sub>

</div>

Además: tareas en lista, tablero o matriz, diario con ánimo, comidas con lista de la compra, listas, fechas que vuelven y resumen de 30 días.

## Lo que tiene de especial

- **Entiende lo que escribes.** «Dentista el martes a las 3», «gasté 20 mil en almuerzo» o «leí 12 páginas» van solos a su sitio.
- **Aguanta los cortes.** Los cambios se ven al instante, se pueden deshacer y esperan en una cola que sobrevive a recargas y caídas de red.
- **Música sin archivos.** Cinco estaciones y cinco ambientes que el navegador sintetiza en vivo con Web Audio.
- **Pixel art hecho con código.** Bots, ciudad, portadas e iconos se dibujan en una rejilla; no hay imágenes.
- **Tus datos son tuyos.** Se aloja en tu equipo, y puedes bajar una copia completa y recuperarla.

## Pruébalo

Solo necesitas Docker.

```sh
cp .env.example .env          # pon POSTGRES_PASSWORD, solo letras y números
docker compose up -d --build --wait
```

Abre <http://localhost:3000> y elige «Quiero mudarme». Verás datos de ejemplo hasta que pulses «Empezar el mío».

<details>
<summary>¿Vienes del planner original?</summary>

Baja ahí tu «Copia completa» y tráela en Ajustes, «Recuperar una copia». Las fotos no viajan.

</details>

## Cómo está hecho

```mermaid
flowchart LR
  P([Persona]) --> F
  subgraph Navegador
    F["React + TanStack"] --> C["Cola persistente<br/>de cambios"]
  end
  C -- "lotes: todo o nada" --> A
  subgraph Docker
    A["API en Go<br/>reglas por negocio"] --> D[("Postgres 18<br/>registros JSONB")]
  end
```

Las carpetas se llaman como el negocio, no como la tecnología. El dominio no depende de nada: Postgres, HTTP y el navegador se enchufan desde fuera.

```
backend/internal/<negocio>     reglas y puertos; al lado, sus adaptadores pg y http
frontend/src/<negocio>         dominio, reglas, puertos, infra/ y ui/
```

`pnpm capas` rechaza en cada revisión que el dominio importe React o infraestructura.

| Decisión | Por qué |
| --- | --- |
| Registros JSONB validados en Go | Un solo camino de guardado y copias fáciles de mover. A cambio, consultar a mano en SQL es menos cómodo |
| Nivel, rachas y misiones se calculan siempre | No hay puntos guardados que se puedan desajustar |
| Contraseñas con argon2id y límite de intentos | Cambiar la contraseña cierra las demás sesiones |
| Imagen final distroless, sin root | Unos 26 MB y menos superficie de ataque |

## Desarrollo

Compilar, instalar y probar ocurre en contenedores. Abre la carpeta en un editor con devcontainers, o:

```sh
npx --yes @devcontainers/cli up --workspace-folder .
docker exec -it -u vscode -w /workspace piso88-dev-dev-1 scripts/dev.sh       # http://localhost:5173
docker exec -u vscode -w /workspace piso88-dev-dev-1 scripts/revisar.sh       # todas las comprobaciones
```

`revisar.sh` pasa las pruebas de Go con Testcontainers, los tipos, las pruebas unitarias, las capas y el formato. Después construye la imagen de producción y la recorre con Playwright en escritorio y móvil.

Las guías de trabajo, para personas y agentes, están en [`.claude/skills`](.claude/skills):

| Skill | Para qué |
| --- | --- |
| [`desarrollar`](.claude/skills/desarrollar/SKILL.md) | Levantar el entorno y saber dónde va cada cosa |
| [`agregar-registro`](.claude/skills/agregar-registro/SKILL.md) | Añadir un tipo de dato nuevo de punta a punta |
| [`verificar-piso88`](.claude/skills/verificar-piso88/SKILL.md) | Comprobar un cambio en un navegador real |
| [`operar`](.claude/skills/operar/SKILL.md) | Actualizar, respaldar, restaurar y publicar con HTTPS |

Para rehacer las capturas, con `scripts/dev.sh` en marcha:

```sh
docker exec -u vscode -w /workspace/frontend piso88-dev-dev-1 node e2e/capturas.mjs ../docs/capturas
```

## Límites

- No hay recuperación de contraseña por correo.
- Las canciones subidas y el temporizador se quedan en cada navegador.

## Licencia

[MIT](LICENSE).
