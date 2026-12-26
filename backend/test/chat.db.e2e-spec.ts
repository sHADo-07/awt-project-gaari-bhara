import { DataSource } from "typeorm";
import { openDb, resetDatabase } from "./helpers/db";
import { CHECK, expectDbError, rowMaker, UNIQUE } from "./helpers/rows";

describe("Database rules: chat", () => {
  let db: DataSource;
  const { user, post } = rowMaker(() => db);

  beforeAll(async () => {
    await resetDatabase();
    db = await openDb();
  });
  afterAll(async () => db.destroy());

  describe("chat", () => {
    let a: string,
      b: string,
      postId: string,
      low: string,
      high: string,
      convId: string;
    beforeAll(async () => {
      a = await user("OWNER");
      b = await user();
      postId = await post(a, { title: "Chat post" });
      [low, high] = a < b ? [a, b] : [b, a];
    });

    it("one conversation for each pair of users for each post, saved in a fixed order", async () => {
      await expectDbError(
        db.query(
          `INSERT INTO conversations (user_low_id, user_high_id, post_id) VALUES ($1,$2,$3)`,
          [high, low, postId],
        ),
        CHECK,
        "conversations_user_order",
      );
      await expectDbError(
        db.query(
          `INSERT INTO conversations (user_low_id, user_high_id, post_id) VALUES ($1,$1,$2)`,
          [low, postId],
        ),
        CHECK,
        "conversations_user_order",
      );
      convId = (
        await db.query(
          `INSERT INTO conversations (user_low_id, user_high_id, post_id) VALUES ($1,$2,$3) RETURNING id`,
          [low, high, postId],
        )
      )[0].id;
      await expectDbError(
        db.query(
          `INSERT INTO conversations (user_low_id, user_high_id, post_id) VALUES ($1,$2,$3)`,
          [low, high, postId],
        ),
        UNIQUE,
        "conversations_one_per_pair_per_post",
      );
    });

    it("a message sent twice with the same browser id is stored once", async () => {
      const cid = "77777777-7777-7777-7777-777777777777";
      await db.query(
        `INSERT INTO messages (conversation_id, sender_id, body, client_msg_id) VALUES ($1,$2,'Hello',$3)`,
        [convId, a, cid],
      );
      await expectDbError(
        db.query(
          `INSERT INTO messages (conversation_id, sender_id, body, client_msg_id) VALUES ($1,$2,'Hello',$3)`,
          [convId, a, cid],
        ),
        UNIQUE,
        "messages_sender_client_id_key",
      );
      // the other person may use the same browser id
      await db.query(
        `INSERT INTO messages (conversation_id, sender_id, body, client_msg_id) VALUES ($1,$2,'Hi',$3)`,
        [convId, b, cid],
      );
    });

    it("rejects empty and too long messages, and message numbers only go up", async () => {
      const send = (body: string) =>
        db.query(
          `INSERT INTO messages (conversation_id, sender_id, body, client_msg_id) VALUES ($1,$2,$3,gen_random_uuid()) RETURNING id`,
          [convId, a, body],
        );
      await expectDbError(send(""), CHECK, "messages_body_length");
      await expectDbError(
        send("x".repeat(2001)),
        CHECK,
        "messages_body_length",
      );
      const m1 = (await send("x".repeat(2000)))[0].id;
      const m2 = (await send("next"))[0].id;
      expect(BigInt(m2)).toBeGreaterThan(BigInt(m1));
    });

    it("keeps one read mark for each person in each conversation", async () => {
      const last = (
        await db.query(
          `SELECT max(id) AS id FROM messages WHERE conversation_id = $1`,
          [convId],
        )
      )[0].id;
      await db.query(
        `INSERT INTO conversation_reads (conversation_id, user_id, last_read_message_id) VALUES ($1,$2,$3)`,
        [convId, a, last],
      );
      await expectDbError(
        db.query(
          `INSERT INTO conversation_reads (conversation_id, user_id, last_read_message_id) VALUES ($1,$2,$3)`,
          [convId, a, last],
        ),
        UNIQUE,
      );
    });
  });
});
