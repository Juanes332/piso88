---
name: operar
description: Levantar, actualizar, respaldar, restaurar, diagnosticar y limpiar la plataforma Piso 88 en Docker. Úsala para todo lo que toque la instalación en uso y no el código.
---

# Operar Piso 88

Órdenes desde la carpeta del proyecto, en el anfitrión. La plataforma es el proyecto de compose `piso88`: `app` y `db`.

## Levantar y actualizar

```sh
cp -n .env.example .env      # solo la primera vez; pon POSTGRES_PASSWORD con letras y números
docker compose up -d --build --wait
```

Queda en http://localhost:3000 (`PORT` en `.env`). `--wait` termina cuando los dos servicios están sanos. Las migraciones se aplican al arrancar.

`POSTGRES_PASSWORD` solo se usa al crear la base. Cambiarla después en `.env` deja a la aplicación sin acceso.

## Diagnosticar

```sh
docker compose ps
docker compose logs --tail 50 app
curl -s localhost:3000/api/salud     # {"ok":true}; falla si no llega a Postgres
```

## Respaldar y restaurar

```sh
docker compose exec -T db pg_dump -U piso88 -Fc piso88 > piso88.dump
```

En PowerShell anterior a 7.4 la redirección estropea los binarios: usa Git Bash.

Restaurar **reemplaza todo lo que hay**. Confirma con quien te lo pide y respalda antes.

```sh
docker compose stop app
docker compose exec -T db pg_restore -U piso88 -d piso88 --clean --if-exists --single-transaction < piso88.dump
docker compose start app
```

Cada persona puede además bajar lo suyo en Ajustes, «Copia completa». Esa copia no lleva las fotos ni las canciones.

## Exponerla fuera de este equipo

El puerto escucha solo en `127.0.0.1`. Pon delante un proxy con HTTPS que fije `X-Forwarded-For`, y en `.env` `COOKIE_SECURE=true` y `TRUST_PROXY=true`. No actives `TRUST_PROXY` sin proxy: dejaría saltarse el límite de intentos.

## Alguien olvidó su contraseña

No hay recuperación por correo. El hash es argon2id y solo lo genera la aplicación, así que no se puede poner una nueva a mano.

## Limpiar

```sh
docker compose down                                   # para; los datos se conservan
docker compose -f .devcontainer/compose.yaml down     # para el entorno de desarrollo
docker image rm piso88:prueba                         # imagen de scripts/revisar.sh
```

`down -v` borra el volumen `piso88_datos`: todas las cuentas y sus datos. Solo si la persona lo pide con esas palabras. No uses `docker system prune`: afecta a otros proyectos. La caché de construcción se conserva a propósito, porque hace que reconstruir tarde segundos.
