import { DataSource } from "typeorm";
import { openDb, resetDatabase } from "./helpers/db";
import { CHECK, EXCLUSION, expectDbError, rowMaker, UNIQUE } from "./helpers/rows";

describe("Database rules: rents and reviews", () => {
  let db: DataSource;
  const { user, post, rent } = rowMaker(() => db);

  beforeAll(async () => {
    await resetDatabase();
    db = await openDb();
  });
  afterAll(async () => db.destroy());

  describe("rents: no double booking", () => {
    let owner: string, renter1: string, renter2: string, postId: string;
    beforeAll(async () => {
      owner = await user("OWNER");
      renter1 = await user();
      renter2 = await user();
      postId = await post(owner);
    });

    it("owner and renter must be different people; dates must be in order", async () => {
      await expectDbError(rent(postId, owner, owner, "2026-12-01", "2026-12-02", "PENDING", owner), CHECK, "rents_different_people");
      await expectDbError(rent(postId, owner, renter1, "2026-12-05", "2026-12-01"), CHECK, "rents_dates_order");
      const stranger = await user();
      await expectDbError(rent(postId, owner, renter1, "2026-12-01", "2026-12-02", "PENDING", stranger), CHECK, "rents_started_by_is_party");
    });

    it("many PENDING rents may overlap (they are only requests)", async () => {
      await rent(postId, owner, renter1, "2026-12-01", "2026-12-05");
      await rent(postId, owner, renter2, "2026-12-03", "2026-12-07");
    });

    it("two CONFIRMED rents of the same post cannot overlap (error 23P01)", async () => {
      await rent(postId, owner, renter1, "2026-12-10", "2026-12-15", "CONFIRMED");
      await expectDbError(rent(postId, owner, renter2, "2026-12-14", "2026-12-18", "CONFIRMED"), EXCLUSION, "rents_no_overlap");
      await expectDbError(rent(postId, owner, renter2, "2026-12-15", "2026-12-15", "ONGOING"), EXCLUSION, "rents_no_overlap");
      await expectDbError(rent(postId, owner, renter2, "2026-12-09", "2026-12-20", "CONFIRMED"), EXCLUSION, "rents_no_overlap");
    });

    it("rents that do not overlap are fine (the day after the end is free)", async () => {
      await rent(postId, owner, renter2, "2026-12-16", "2026-12-20", "CONFIRMED");
      await rent(postId, owner, renter2, "2026-12-06", "2026-12-09", "CONFIRMED");
    });

    it("a different post has its own calendar", async () => {
      const other = await post(owner, { title: "Other car" });
      await rent(other, owner, renter2, "2026-12-10", "2026-12-15", "CONFIRMED");
    });

    it("a CANCELLED rent frees the dates, and a pending one can be confirmed only without a clash", async () => {
      const p = await post(owner, { title: "Third car" });
      const first = (await rent(p, owner, renter1, "2026-12-01", "2026-12-05", "CONFIRMED"))[0].id;
      const second = (await rent(p, owner, renter2, "2026-12-03", "2026-12-04", "PENDING"))[0].id;
      await expectDbError(db.query(`UPDATE rents SET status = 'CONFIRMED' WHERE id = $1`, [second]), EXCLUSION);
      await db.query(`UPDATE rents SET status = 'CANCELLED' WHERE id = $1`, [first]);
      await db.query(`UPDATE rents SET status = 'CONFIRMED' WHERE id = $1`, [second]);
    });

    it("concurrency: 20 people confirm the same dates at the same time, exactly one wins", async () => {
      const p = await post(owner, { title: "Busy car" });
      const renters = await Promise.all(Array.from({ length: 20 }, () => user()));
      const ids = (
        await Promise.all(renters.map((r) => rent(p, owner, r, "2027-01-10", "2027-01-12", "PENDING")))
      ).map((rows) => rows[0].id as string);
      const results = await Promise.allSettled(
        ids.map((id) => db.query(`UPDATE rents SET status = 'CONFIRMED' WHERE id = $1`, [id])),
      );
      expect(results.filter((r) => r.status === "fulfilled")).toHaveLength(1);
      expect(results.filter((r) => r.status === "rejected")).toHaveLength(19);
      const confirmed = await db.query(`SELECT count(*)::int AS n FROM rents WHERE post_id = $1 AND status = 'CONFIRMED'`, [p]);
      expect(confirmed[0].n).toBe(1);
    });

    it("keeps the status history and deletes it with the rent", async () => {
      const id = (await rent(postId, owner, renter1, "2027-02-01", "2027-02-02"))[0].id;
      await db.query(`INSERT INTO rent_status_history (rent_id, old_status, new_status, changed_by) VALUES ($1, NULL, 'PENDING', $2)`, [id, renter1]);
      await db.query(`INSERT INTO rent_status_history (rent_id, old_status, new_status, changed_by, note) VALUES ($1, 'PENDING', 'CANCELLED', $2, 'Changed my mind')`, [id, renter1]);
      expect((await db.query(`SELECT count(*)::int AS n FROM rent_status_history WHERE rent_id = $1`, [id]))[0].n).toBe(2);
      await db.query(`DELETE FROM rents WHERE id = $1`, [id]);
      expect((await db.query(`SELECT count(*)::int AS n FROM rent_status_history WHERE rent_id = $1`, [id]))[0].n).toBe(0);
    });
  });

  describe("reviews", () => {
    let owner: string, renter: string, rentId: string;
    beforeAll(async () => {
      owner = await user("OWNER");
      renter = await user();
      const p = await post(owner, { title: "Reviewed car" });
      rentId = (await rent(p, owner, renter, "2027-03-01", "2027-03-02", "ENDED"))[0].id;
    });
    const review = (author: string, subject: string, rating: number, comment = "Good rent") =>
      db.query(`INSERT INTO reviews (rent_id, author_id, subject_id, rating, comment) VALUES ($1,$2,$3,$4,$5)`, [rentId, author, subject, rating, comment]);

    it("each side can review once; a second review by the same person is rejected", async () => {
      await review(renter, owner, 5);
      await review(owner, renter, 4);
      await expectDbError(review(renter, owner, 3), UNIQUE, "reviews_one_per_author_per_rent");
    });

    it("rating must be 1 to 5, text must exist, nobody reviews themselves", async () => {
      const x = await user();
      await expectDbError(review(x, owner, 0), CHECK, "reviews_rating_range");
      await expectDbError(review(x, owner, 6), CHECK, "reviews_rating_range");
      await expectDbError(review(x, owner, 3, "   "), CHECK, "reviews_comment_length");
      await expectDbError(review(x, x, 3), CHECK, "reviews_author_not_subject");
    });
  });
});
