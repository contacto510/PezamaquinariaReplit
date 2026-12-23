// Aplica en orden los archivos .sql de db/migrations a DATABASE_URL.
// Cada archivo debe poder repetirse sin efectos (IF NOT EXISTS) y no borrar datos.
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { pool } from "../db/index";

const folder = path.resolve(import.meta.dirname, "../db/migrations");
try {
  const files = (await readdir(folder)).filter(file => file.endsWith(".sql")).sort();
  for (const file of files) {
    await pool.query(await readFile(path.join(folder, file), "utf8"));
    console.log(`Migración aplicada o ya vigente: ${file}`);
  }
} catch (error) {
  console.error("No se pudieron aplicar las migraciones:", error);
  process.exitCode = 1;
} finally {
  await pool.end();
}
