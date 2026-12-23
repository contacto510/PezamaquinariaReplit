#!/bin/bash
set -e
npm install
# Solo aplica los archivos de db/migrations. Nunca fuerza el esquema:
# "drizzle-kit push --force" puede borrar columnas con datos.
npm run db:migrate
