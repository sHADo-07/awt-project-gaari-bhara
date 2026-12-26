import { join } from "path";
import { DataSource } from "typeorm";

// Every migration in the folder, so the tests work with any set of modules.
export const MIGRATIONS = [join(__dirname, "../../src/database/migrations/*.ts")];

export const connection = (database: string) => ({
  type: "postgres" as const,
  host: process.env.DB_HOST || "localhost",
  port: Number(process.env.DB_PORT || 5432),
  username: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database,
});

/** Creates the "_test" database if it is missing (so nobody has to do it by hand). */
async function ensureTestDatabase() {
  const name = process.env.DB_DATABASE!;
  const admin = new DataSource(connection("postgres"));
  await admin.initialize();
  try {
    const found = await admin.query(`SELECT 1 FROM pg_database WHERE datname = $1`, [name]);
    if (!found.length) await admin.query(`CREATE DATABASE "${name}"`);
  } finally {
    await admin.destroy();
  }
}

/** Wipes the test database and builds every table again from the migrations. */
export async function resetDatabase() {
  await ensureTestDatabase();
  const ds = new DataSource({
    ...connection(process.env.DB_DATABASE!),
    migrations: MIGRATIONS,
  });
  await ds.initialize();
  try {
    await ds.query(`DROP SCHEMA public CASCADE`);
    await ds.query(`CREATE SCHEMA public`);
    await ds.runMigrations();
  } finally {
    await ds.destroy();
  }
}

export function openDb() {
  return new DataSource(connection(process.env.DB_DATABASE!)).initialize();
}
