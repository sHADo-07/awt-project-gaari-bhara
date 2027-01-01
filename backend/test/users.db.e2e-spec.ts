import { DataSource } from "typeorm";
import { openDb, resetDatabase } from "./helpers/db";
import { CHECK, expectDbError, rowMaker, UNIQUE } from "./helpers/rows";

describe("Database rules: users", () => {
  let db: DataSource;
  const { user } = rowMaker(() => db);

  beforeAll(async () => {
    await resetDatabase();
    db = await openDb();
  });
  afterAll(async () => db.destroy());

  describe("users", () => {
    it("rejects the same email or phone twice, upper-case emails and bad phones", async () => {
      await db.query(
        `INSERT INTO users (role, full_name, email, phone, password_hash) VALUES ('RENTER','A','a@example.com','01711111111','x')`,
      );
      await expectDbError(
        db.query(
          `INSERT INTO users (role, full_name, email, phone, password_hash) VALUES ('OWNER','B','a@example.com','01711111112','x')`,
        ),
        UNIQUE,
        "users_email_key",
      );
      await expectDbError(
        db.query(
          `INSERT INTO users (role, full_name, email, phone, password_hash) VALUES ('OWNER','B','b@example.com','01711111111','x')`,
        ),
        UNIQUE,
        "users_phone_key",
      );
      await expectDbError(
        db.query(
          `INSERT INTO users (role, full_name, email, phone, password_hash) VALUES ('OWNER','B','B@Example.com','01711111113','x')`,
        ),
        CHECK,
        "users_email_lowercase",
      );
      await expectDbError(
        db.query(
          `INSERT INTO users (role, full_name, email, phone, password_hash) VALUES ('OWNER','B','c@example.com','12345','x')`,
        ),
        CHECK,
        "users_phone_format",
      );
      await expectDbError(
        db.query(
          `INSERT INTO users (role, full_name, email, phone, password_hash) VALUES ('KING','B','d@example.com','01711111114','x')`,
        ),
        "22P02",
      );
    });

    it("keeps updated_at correct by itself", async () => {
      const id = await user();
      const before = (await db.query(`SELECT updated_at FROM users WHERE id = $1`, [id]))[0]
        .updated_at as Date;
      await new Promise((r) => setTimeout(r, 20));
      await db.query(`UPDATE users SET full_name = 'Changed' WHERE id = $1`, [id]);
      const after = (await db.query(`SELECT updated_at FROM users WHERE id = $1`, [id]))[0]
        .updated_at as Date;
      expect(after.getTime()).toBeGreaterThan(before.getTime());
    });
  });
});
