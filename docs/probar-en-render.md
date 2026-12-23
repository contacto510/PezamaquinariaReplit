# Probar el sistema en Render

Ambiente de prueba, separado del sistema real. Usar siempre una base nueva,
claves inventadas y clientes inventados.

## 1. Crear la base (Neon)

1. Crear un proyecto nuevo y vacío en Neon. No usar el proyecto del sistema real
   ni una rama (branch) suya: una rama copia los datos reales.
2. Copiar la cadena de conexión (`postgresql://...`).

La base que ofrece Render no sirve: el sistema usa el conector propio de Neon.

## 2. Crear el servicio (Render)

1. New → Blueprint, y conectar este repositorio.
2. Elegir la branch `arreglos-urgentes`. Render lee `render.yaml`.
3. Capturar los valores que pide:
   - `DATABASE_URL`: la conexión del paso 1.
   - `ADMIN_EMAIL` y `ADMIN_PASSWORD`: un acceso inventado para la prueba.
4. Crear. Las tablas se crean solas durante la instalación.

Si la pantalla no permite elegir la branch, crear un Web Service manual con:

| Campo | Valor |
|---|---|
| Branch | `arreglos-urgentes` |
| Build Command | `npm ci --include=dev && npm run db:init && npm run build` |
| Start Command | `npm run start` |
| Variables | Las tres anteriores, `NODE_ENV=production` y `TZ=America/Mexico_City` |

## 3. Qué probar

- Crear y editar una cotización; revisar subtotal, IVA y total.
- Crear dos reparaciones; los folios deben ser distintos.
- Repetir un folio de reparación a mano; debe avisar.
- Crear un reporte con un abono e intentar borrar su proyecto y su cliente;
  no debe permitirlo.

## Límites

- Las fotos de reparaciones no funcionan: dependen del almacenamiento de Replit.
- El correo y la recepción de solicitudes de WordPress quedan apagados.
- El plan gratuito se duerme tras 15 minutos sin uso; la primera visita
  después de eso tarda alrededor de un minuto.
- `npm run db:init` solo crea tablas en una base vacía. No actualiza una
  existente: para eso se usa `npm run db:migrate`.

Al terminar, borrar el servicio de Render y el proyecto de prueba en Neon.
