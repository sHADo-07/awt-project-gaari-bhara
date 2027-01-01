import { INestApplication } from "@nestjs/common";
import request from "supertest";
import { DataSource } from "typeorm";
import { createTestApp } from "./helpers/app";
import { MIGRATIONS, connection, openDb, resetDatabase } from "./helpers/db";

/** Run "pnpm test:complete" after all four parts are joined. */
describe("The complete project", () => {
  let app: INestApplication;
  let db: DataSource;

  const tableNames = async (): Promise<string[]> => {
    const rows = await db.query(
      `SELECT table_name FROM information_schema.tables WHERE table_schema = 'public' AND table_name <> 'migrations'`,
    );
    return rows.map((row: { table_name: string }) => row.table_name).sort();
  };

  beforeAll(async () => {
    await resetDatabase();
    app = await createTestApp();
    db = await openDb();
  });
  afterAll(async () => {
    await app.close();
    await db.destroy();
  });

  it("has all 11 tables", async () => {
    expect(await tableNames()).toEqual([
      "categories",
      "conversation_reads",
      "conversations",
      "districts",
      "messages",
      "post_images",
      "posts",
      "rent_status_history",
      "rents",
      "reviews",
      "users",
    ]);
  });

  // 401 means the route is there and asks for a login. 404 means the part is missing.
  it.each([
    ["Sadat", "/users/me", 401],
    ["Sadat", "/admin/users", 401],
    ["Arikh", "/categories", 200],
    ["Arikh", "/posts", 200],
    ["Arikh", "/admin/posts", 401],
    ["Adila", "/rents/my", 401],
    ["Adila", "/reviews", 200],
    ["Arijit", "/conversations", 401],
    ["Arijit", "/messages", 401],
  ])("%s: GET %s answers %i", async (_owner, path, status) => {
    await request(app.getHttpServer()).get(path).expect(status);
  });

  it("can be rolled back and built again (down() works)", async () => {
    const ds = await new DataSource({
      ...connection(process.env.DB_DATABASE!),
      migrations: MIGRATIONS,
    }).initialize();
    try {
      for (let i = 0; i < ds.migrations.length; i++) await ds.undoLastMigration();
      expect(await tableNames()).toEqual([]);
      const types = await db.query(
        `SELECT typname FROM pg_type t JOIN pg_namespace n ON n.oid = t.typnamespace WHERE n.nspname = 'public' AND t.typtype = 'e'`,
      );
      expect(types).toEqual([]);
      await ds.runMigrations();
      expect(await tableNames()).toHaveLength(11);
    } finally {
      await ds.destroy();
    }
  });
});
