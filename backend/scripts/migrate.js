/**
 * Noticeify — scripts/migrate.js
 *
 * Applies SQL files in backend/migrations/ in filename order, once each.
 * Applied files are recorded in the schema_migrations table.
 *
 * Each migration file manages its own BEGIN/COMMIT, so files are run as-is.
 *
 * Environment variables:
 *   DATABASE_URL          — required
 *   MIGRATIONS_BASELINE   — optional. For a database that was already
 *                           migrated by hand: every file whose name sorts at
 *                           or below this prefix (e.g. "004") is recorded as
 *                           applied without being run.
 *
 * Usage: npm run migrate
 */

import fs   from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import pg   from 'pg';

const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'migrations');

if (!process.env.DATABASE_URL) {
  console.error('[migrate] DATABASE_URL is not set');
  process.exit(1);
}

const client = new pg.Client({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false,
});

async function main() {
  await client.connect();
  await client.query(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      filename   TEXT        PRIMARY KEY,
      applied_at TIMESTAMPTZ NOT NULL DEFAULT now()
    )`);

  const { rows } = await client.query('SELECT filename FROM schema_migrations');
  const applied  = new Set(rows.map((r) => r.filename));
  const files    = (await fs.readdir(dir)).filter((f) => f.endsWith('.sql')).sort();
  const baseline = process.env.MIGRATIONS_BASELINE;

  let ran = 0;
  for (const file of files) {
    if (applied.has(file)) continue;

    if (baseline && file.slice(0, baseline.length) <= baseline) {
      await client.query('INSERT INTO schema_migrations (filename) VALUES ($1)', [file]);
      console.log(`[migrate] baselined ${file}`);
      continue;
    }

    console.log(`[migrate] applying ${file}`);
    const sql = await fs.readFile(path.join(dir, file), 'utf8');
    try {
      await client.query(sql);
    } catch (err) {
      await client.query('ROLLBACK').catch(() => {});
      throw new Error(`${file}: ${err.message}`);
    }
    await client.query('INSERT INTO schema_migrations (filename) VALUES ($1)', [file]);
    ran++;
  }
  console.log(`[migrate] done — ${ran} applied, ${files.length - ran} already up to date`);
}

main()
  .catch((err) => {
    console.error('[migrate] failed:', err.message);
    process.exitCode = 1;
  })
  .finally(() => client.end());
