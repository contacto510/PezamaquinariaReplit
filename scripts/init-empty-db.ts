// Crea las tablas SOLO si DATABASE_URL apunta a una base vacía.
// Si ya existe cualquier tabla no modifica nada: es seguro repetirlo en cada
// instalación y no altera una base con datos aunque se configure por error.
import { execFileSync } from "node:child_process";
import path from "node:path";
import { pool } from "../db/index";

const root = path.resolve(import.meta.dirname, "..");
try {
  const { rows } = await pool.query(
    "SELECT COUNT(*)::int AS total FROM pg_catalog.pg_tables WHERE schemaname = 'public'",
  );
  if (rows[0].total > 0) {
    console.log(`La base ya tiene ${rows[0].total} tablas: no se modificó nada.`);
  } else {
    console.log("Base vacía: creando tablas...");
    const drizzleKit = path.join(root, "node_modules/drizzle-kit/bin.cjs");
    execFileSync(process.execPath, [drizzleKit, "push", "--config=./drizzle.config.ts"], { cwd: root, stdio: "inherit" });
    const created = await pool.query("SELECT to_regclass('public.quotations') IS NOT NULL AS ok");
    if (!created.rows[0].ok) throw new Error("Las tablas no se crearon");
    // Índices que solo existen en los archivos .sql.
    execFileSync(process.execPath, ["--import", "tsx", path.join(root, "scripts/apply-migrations.ts")], { cwd: root, stdio: "inherit" });
  }
} catch (error) {
  console.error("No se pudo preparar la base:", error instanceof Error ? error.message : error);
  process.exitCode = 1;
} finally {
  await pool.end();
}
