---
name: agregar-registro
description: Añadir a Piso 88 un tipo de dato, un campo o una sección nueva, en los dos lados y con sus pruebas. Úsala cuando haya que guardar algo que hoy no se guarda.
---

# Agregar un tipo de registro

`listas` es el ejemplo más corto: `backend/internal/listas/listas.go` y `frontend/src/listas`.

## Un campo nuevo

1. Añádelo a la estructura Go del módulo con su etiqueta `json`, y su límite en `Validar`. Sin esto, la API rechaza el campo.
2. Añádelo al esquema zod en `dominio.ts` con un valor por defecto (`texto`, `numero`, `si` de `@/compartido/campos`): los registros viejos no lo tienen.
3. Úsalo en su editor, con `maxLength` o `max` iguales al límite de Go.

No hace falta migración.

## Un tipo nuevo

1. Backend: crea `internal/<negocio>/<negocio>.go` con la estructura, `Validar() error` y `var Tipos = registros.Catalogo{"<kind>": registros.De[Estructura]()}`. Súmalo en `internal/catalogo/catalogo.go`.
2. Frontend: crea `src/<negocio>/dominio.ts` con `registro('<kind>', {…})` y súmalo a `esquemas` en `src/piso/dominio.ts`. Desde ahí `piso.<kind>` ya existe y está tipado.
3. Ponle datos de muestra en `src/piso/ejemplo.ts`. `src/buscar/dominio.ts` si se debe poder buscar.
4. Cálculos en `dominio.ts` o `reglas.ts`, con su prueba al lado.

## Una sección nueva

1. `src/<negocio>/ui/PaginaX.tsx`, y su ruta en `src/rutas/_piso/x.tsx`.
2. Añádela a `src/marco/secciones.ts`. TypeScript pedirá su azulejo en `src/hoy/ui/Portal.tsx`, y el recorrido e2e la visitará solo.
3. Lo que se puede compartir por enlace (mes, vista, filtro) va en la URL, con `validateSearch` y `.catch`.

## Terminado

`scripts/revisar.sh` en verde, y el flujo hecho en el navegador con la skill `verificar-piso88`: crear, editar, borrar, deshacer y recargar.
