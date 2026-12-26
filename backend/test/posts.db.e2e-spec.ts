import { DataSource } from "typeorm";
import { openDb, resetDatabase } from "./helpers/db";
import { CHECK, expectDbError, FOREIGN_KEY, rowMaker } from "./helpers/rows";

describe("Database rules: posts, categories and districts", () => {
  let db: DataSource;
  const { user, post } = rowMaker(() => db);

  beforeAll(async () => {
    await resetDatabase();
    db = await openDb();
  });
  afterAll(async () => db.destroy());

  it("loads the seed data: 64 districts in 8 divisions and 6 categories", async () => {
    expect((await db.query(`SELECT count(*)::int AS n FROM districts`))[0].n).toBe(64);
    expect((await db.query(`SELECT count(DISTINCT division)::int AS n FROM districts`))[0].n).toBe(8);
    expect((await db.query(`SELECT count(*)::int AS n FROM categories`))[0].n).toBe(6);
    const dhaka = await db.query(`SELECT division FROM districts WHERE name = 'Dhaka'`);
    expect(dhaka[0].division).toBe("Dhaka");
  });


  describe("posts", () => {
    it("a user cannot be deleted while posts point to them", async () => {
      const id = await user("OWNER");
      await post(id);
      await expectDbError(db.query(`DELETE FROM users WHERE id = $1`, [id]), FOREIGN_KEY);
    });

    it("rejects a negative price and an end date before the start date", async () => {
      const a = await user("OWNER");
      await expectDbError(post(a, { price: -1 }), CHECK, "posts_price_not_negative");
      await expectDbError(post(a, { from: "2026-12-10", to: "2026-12-01" }), CHECK, "posts_dates_order");
      await expectDbError(post(a, { title: "   " }), CHECK, "posts_title_not_empty");
    });

    it("rejects an unknown category or district", async () => {
      const a = await user("OWNER");
      await expectDbError(
        db.query(`INSERT INTO posts (author_id, post_type, title, body, category_id, district_id) VALUES ($1,'OFFER','t','b',999,1)`, [a]),
        FOREIGN_KEY,
      );
    });

    it("starts as ACTIVE and OPEN, and deleting a post deletes its images", async () => {
      const a = await user("OWNER");
      const p = await post(a);
      const row = (await db.query(`SELECT status, rent_status FROM posts WHERE id = $1`, [p]))[0];
      expect(row).toEqual({ status: "ACTIVE", rent_status: "OPEN" });
      await db.query(
        `INSERT INTO post_images (post_id, file_path, position) VALUES ($1, '/uploads/a.jpg', 0), ($1, '/uploads/b.jpg', 1)`,
        [p],
      );
      await db.query(`DELETE FROM posts WHERE id = $1`, [p]);
      expect((await db.query(`SELECT count(*)::int AS n FROM post_images WHERE post_id = $1`, [p]))[0].n).toBe(0);
    });
  });
});
