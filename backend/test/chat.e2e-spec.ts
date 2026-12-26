import { INestApplication } from "@nestjs/common";
import { randomUUID } from "node:crypto";
import request from "supertest";
import { DataSource } from "typeorm";
import {
  bearer,
  createAdmin,
  createPost,
  dayFromToday,
  registerUser,
  TestUser,
} from "./helpers/api";
import { createTestApp } from "./helpers/app";
import { openDb, resetDatabase } from "./helpers/db";

const NOBODY = "00000000-0000-4000-8000-000000000000";

describe("Chat (e2e)", () => {
  let app: INestApplication;
  let db: DataSource;
  let owner: TestUser, renter: TestUser, stranger: TestUser, admin: TestUser;
  let post: { id: string; title: string };
  let chatId: string;

  const http = () => request(app.getHttpServer());
  const get = (user: TestUser, path: string) =>
    http().get(path).set(bearer(user));
  const open = (user: TestUser, post_id: string) =>
    http().post("/conversations").set(bearer(user)).send({ post_id });
  const send = (user: TestUser, body: unknown, over: object = {}) =>
    http()
      .post("/messages")
      .set(bearer(user))
      .send({ conversation_id: chatId, body, ...over });
  const markRead = (user: TestUser, last_read_message_id: string) =>
    http()
      .post("/conversation_reads")
      .set(bearer(user))
      .send({ conversation_id: chatId, last_read_message_id });
  const inbox = async (user: TestUser) =>
    (await get(user, "/conversations").expect(200)).body;

  beforeAll(async () => {
    await resetDatabase();
    app = await createTestApp();
    db = await openDb();
    owner = await registerUser(app, "OWNER", "Karim Owner");
    renter = await registerUser(app, "RENTER", "Rahim Renter");
    stranger = await registerUser(app, "RENTER", "Nusrat Renter");
    admin = await createAdmin(app, db);
    post = await createPost(app, owner);
  });
  afterAll(async () => {
    await app.close();
    await db.destroy();
  });

  describe("opening a chat", () => {
    it("needs a login and a real, visible post", async () => {
      await http().post("/conversations").send({}).expect(401);
      await open(renter, "abc").expect(400);
      await open(renter, NOBODY).expect(404);

      const hidden = await createPost(app, owner);
      await http()
        .patch(`/admin/posts/${hidden.id}/hide`)
        .set(bearer(admin))
        .send({})
        .expect(200);
      await open(renter, hidden.id).expect(404);
    });

    it("is not for my own post and not for admins", async () => {
      await open(owner, post.id).expect(400);
      await open(admin, post.id).expect(400);
    });

    it("lets the author write first only to someone who asked for the post", async () => {
      const mine = await createPost(app, owner);
      const write = (user_id: string) =>
        http()
          .post("/conversations")
          .set(bearer(owner))
          .send({ post_id: mine.id, user_id });

      await write(owner.id).expect(400);
      await write(renter.id).expect(403);
      await http()
        .post("/rents")
        .set(bearer(renter))
        .send({
          post_id: mine.id,
          start_date: dayFromToday(1),
          end_date: dayFromToday(2),
        })
        .expect(201);
      const chat = await write(renter.id).expect(200);
      expect(chat.body.other.id).toBe(renter.id);
      expect((await open(renter, mine.id)).body.id).toBe(chat.body.id);
    });

    it("gives one chat for the same two people and post", async () => {
      const first = await open(renter, post.id).expect(200);
      const second = await open(renter, post.id).expect(200);
      expect(second.body.id).toBe(first.body.id);
      expect(first.body).toMatchObject({
        post: { id: post.id, title: post.title },
        other: { id: owner.id, role: "OWNER" },
        last_message: null,
        unread_count: 0,
      });
      chatId = first.body.id;
    });

    it("works when two requests come at the same time", async () => {
      const other = await createPost(app, owner);
      const results = await Promise.all(
        Array.from({ length: 8 }, () => open(renter, other.id)),
      );
      expect(results.every((r) => r.status === 200)).toBe(true);
      expect(new Set(results.map((r) => r.body.id)).size).toBe(1);
    });

    it("stays out of the inbox until someone writes", async () => {
      expect(await inbox(owner)).toEqual([]);
    });
  });

  describe("messages", () => {
    it("must have text, 2000 characters at most", async () => {
      await send(renter, "").expect(400);
      await send(renter, "   ").expect(400);
      await send(renter, 5).expect(400);
      await send(renter, "x".repeat(2001)).expect(400);
      await send(renter, "Hi", { sender_id: owner.id }).expect(400);
    });

    it("go to the two people of the chat only", async () => {
      await send(stranger, "Let me in").expect(404);
      await get(stranger, `/conversations/${chatId}`).expect(404);
      await get(stranger, `/messages?conversation_id=${chatId}`).expect(404);
      await get(renter, "/messages").expect(400);
    });

    it("come back oldest first, and only the new ones with after", async () => {
      const hello = await send(renter, "  Is it free on Friday?  ").expect(201);
      expect(hello.body.body).toBe("Is it free on Friday?");
      expect(hello.body.sender_id).toBe(renter.id);
      await send(owner, "Yes, it is.").expect(201);

      const path = `/messages?conversation_id=${chatId}`;
      const all = (await get(owner, path)).body;
      expect(all.map((m: any) => m.body)).toEqual([
        "Is it free on Friday?",
        "Yes, it is.",
      ]);
      expect((await get(owner, `${path}&after=${all[0].id}`)).body).toEqual([
        all[1],
      ]);
      expect((await get(owner, `${path}&before=${all[1].id}`)).body).toEqual([
        all[0],
      ]);
      await get(owner, `${path}&after=abc`).expect(400);
    });

    it("sent twice with the same browser id are saved once", async () => {
      const client_msg_id = randomUUID();
      const first = await send(renter, "Once", { client_msg_id }).expect(201);
      const again = await send(renter, "Once", { client_msg_id }).expect(201);
      expect(again.body.id).toBe(first.body.id);
    });

    it("can be changed and deleted only by the sender", async () => {
      const { id } = (await send(renter, "Tpyo").expect(201)).body;
      const path = `/messages/${id}`;
      await http()
        .patch(path)
        .set(bearer(owner))
        .send({ body: "x" })
        .expect(403);
      await http().delete(path).set(bearer(owner)).expect(403);

      const edited = await http()
        .patch(path)
        .set(bearer(renter))
        .send({ body: "Typo" })
        .expect(200);
      expect(edited.body.body).toBe("Typo");

      await markRead(owner, id).expect(200);
      await http().delete(path).set(bearer(renter)).expect(200);
      await get(renter, path).expect(404);
      expect((await inbox(owner))[0].last_message.body).toBe("Once");
    });
  });

  describe("inbox and read marks", () => {
    it("shows the name, the post, the last message and the unread count", async () => {
      const [chat] = await inbox(owner);
      expect(chat).toMatchObject({
        id: chatId,
        post: { title: post.title },
        other: { fullName: expect.stringContaining("Rahim") },
        last_message: { body: "Once", sender_id: renter.id },
      });
      expect(JSON.stringify(chat)).not.toContain(renter.phone);
    });

    it("counts only the messages I did not read, and never goes back", async () => {
      const first = (await send(renter, "One").expect(201)).body;
      const second = (await send(renter, "Two").expect(201)).body;

      await markRead(owner, first.id).expect(200);
      expect((await inbox(owner))[0].unread_count).toBe(1);
      await markRead(owner, second.id).expect(200);
      expect((await inbox(owner))[0].unread_count).toBe(0);
      await markRead(owner, first.id).expect(200);
      expect((await inbox(owner))[0].unread_count).toBe(0);

      const mine = (await get(owner, "/conversation_reads")).body;
      expect(mine).toHaveLength(1);
      expect(mine[0].last_read_message_id).toBe(second.id);
    });

    it("refuses a message of another chat, a bad id and a stranger", async () => {
      await markRead(owner, "999999").expect(404);
      await markRead(owner, "abc").expect(400);
      await markRead(stranger, "1").expect(404);
    });

    it("puts the chat with the newest message on top", async () => {
      const second = await createPost(app, owner, { title: "Honda Hornet" });
      const other = (await open(stranger, second.id)).body;
      await send(stranger, "Hello", { conversation_id: other.id }).expect(201);
      expect((await inbox(owner)).map((c: any) => c.id)).toEqual([
        other.id,
        chatId,
      ]);
      await send(renter, "Me again").expect(201);
      expect((await inbox(owner))[0].id).toBe(chatId);
    });
  });
});
