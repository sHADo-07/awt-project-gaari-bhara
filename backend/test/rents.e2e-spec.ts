import { INestApplication } from "@nestjs/common";
import request from "supertest";
import { DataSource } from "typeorm";
import { bearer, createAdmin, createPost, dayFromToday, registerUser, TestUser } from "./helpers/api";
import { createTestApp } from "./helpers/app";
import { openDb, resetDatabase } from "./helpers/db";

const NOBODY = "00000000-0000-4000-8000-000000000000";

describe("Rents (e2e)", () => {
  let app: INestApplication;
  let db: DataSource;
  let owner: TestUser, otherOwner: TestUser, renter: TestUser, renter2: TestUser, admin: TestUser;

  const http = () => request(app.getHttpServer());
  const ask = (user: TestUser, body: object) => http().post("/rents").set(bearer(user)).send(body);
  const act = (user: TestUser, id: string, action: string, body: object = {}) =>
    http().post(`/rents/${id}/${action}`).set(bearer(user)).send(body);
  const see = (user: TestUser, path: string) => http().get(path).set(bearer(user));

  /** A new offer with one request on it. */
  const newRequest = async (from = 1, to = 3) => {
    const post = await createPost(app, owner);
    const res = await ask(renter, { post_id: post.id, start_date: dayFromToday(from), end_date: dayFromToday(to), agreed_price: 400000 });
    expect(res.status).toBe(201);
    return { post, rent: res.body };
  };
  const rentStatusOf = async (postId: string) => (await http().get(`/posts/${postId}`)).body.rentStatus;

  beforeAll(async () => {
    await resetDatabase();
    app = await createTestApp();
    db = await openDb();
    owner = await registerUser(app, "OWNER", "Karim Owner");
    otherOwner = await registerUser(app, "OWNER", "Salma Owner");
    renter = await registerUser(app, "RENTER", "Rahim Renter");
    renter2 = await registerUser(app, "RENTER", "Nusrat Renter");
    admin = await createAdmin(app, db);
  });
  afterAll(async () => {
    await app.close();
    await db.destroy();
  });

  describe("asking for a rent", () => {
    it("needs a login", async () => {
      await http().post("/rents").send({}).expect(401);
      await http().get("/rents/my").expect(401);
    });

    it("checks every field", async () => {
      const res = await ask(renter, { post_id: "abc", start_date: "2026-02-30", end_date: "soon", agreed_price: -5, extra: 1 });
      expect(res.status).toBe(400);
      for (const field of ["post_id", "start_date", "end_date", "agreed_price", "extra"]) {
        expect(res.body.message.join(" ")).toContain(field);
      }
    });

    it("refuses wrong dates", async () => {
      const post = await createPost(app, owner, { dateFrom: dayFromToday(2), dateTo: dayFromToday(10) });
      const book = (from: number, to: number) => ask(renter, { post_id: post.id, start_date: dayFromToday(from), end_date: dayFromToday(to) });

      expect((await book(5, 4)).body.message).toBe("End date cannot be before start date");
      expect((await book(-1, 4)).body.message).toBe("Start date cannot be in the past");
      expect((await book(1, 4)).body.message).toBe("Rent dates must be within the offered dates");
      expect((await book(9, 11)).status).toBe(400);
      expect((await book(2, 10)).status).toBe(201);
    });

    it("refuses an unknown post, a closed post and my own post", async () => {
      const dates = { start_date: dayFromToday(1), end_date: dayFromToday(1) };
      await ask(renter, { post_id: NOBODY, ...dates }).expect(404);

      const post = await createPost(app, owner);
      await ask(owner, { post_id: post.id, ...dates }).expect(403);
      await http().patch(`/posts/${post.id}/close`).set(bearer(owner)).expect(200);
      await ask(renter, { post_id: post.id, ...dates }).expect(409);
    });

    it("lets renters ask on an OFFER and owners answer a REQUEST, not the other way", async () => {
      const dates = { start_date: dayFromToday(1), end_date: dayFromToday(2) };
      const offer = await createPost(app, owner);
      await ask(otherOwner, { post_id: offer.id, ...dates }).expect(403);

      const wanted = await createPost(app, renter);
      await ask(renter2, { post_id: wanted.id, ...dates }).expect(403);
      const res = await ask(owner, { post_id: wanted.id, ...dates }).expect(201);
      expect(res.body).toMatchObject({ owner_id: owner.id, renter_id: renter.id, started_by: owner.id, status: "PENDING" });
    });

    it("returns the names, the post and what I can do, but never phone or email", async () => {
      const { post, rent } = await newRequest();
      expect(rent.owner).toEqual({ id: owner.id, fullName: expect.stringContaining("Karim"), role: "OWNER" });
      expect(rent.renter.fullName).toContain("Rahim");
      expect(rent.post).toMatchObject({ id: post.id, title: post.title, authorId: owner.id });
      expect(rent.actions).toEqual(["cancel"]);
      expect(rent.reviewed_by_me).toBe(false);
      expect(JSON.stringify(rent)).not.toContain(owner.phone);
      expect(JSON.stringify(rent)).not.toContain(owner.email);

      const forOwner = (await see(owner, `/rents/${rent.id}`)).body;
      expect(forOwner.actions).toEqual(["confirm", "decline", "cancel"]);
    });

    it("the same request sent twice is saved once", async () => {
      const post = await createPost(app, owner);
      const body = { post_id: post.id, start_date: dayFromToday(1), end_date: dayFromToday(2) };
      const first = await ask(renter, body).expect(201);
      const second = await ask(renter, body).expect(201);
      expect(second.body.id).toBe(first.body.id);
    });
  });

  describe("the status flow", () => {
    it("PENDING → CONFIRMED → ONGOING → ENDED, and the post follows", async () => {
      const { post, rent } = await newRequest();
      expect(await rentStatusOf(post.id)).toBe("OPEN");

      expect((await act(owner, rent.id, "confirm").expect(200)).body.status).toBe("CONFIRMED");
      expect(await rentStatusOf(post.id)).toBe("BOOKED");

      expect((await act(owner, rent.id, "handover").expect(200)).body.status).toBe("ONGOING");
      expect(await rentStatusOf(post.id)).toBe("ON_RENT");

      expect((await act(renter, rent.id, "end", { note: "Returned with a full tank" }).expect(200)).body.status).toBe("ENDED");
      expect(await rentStatusOf(post.id)).toBe("OPEN");

      const history = (await see(renter, `/rents/${rent.id}/history`)).body;
      expect(history.map((h: any) => h.new_status)).toEqual(["PENDING", "CONFIRMED", "ONGOING", "ENDED"]);
      expect(history[1].changed_by_name).toContain("Karim");
      expect(history[3].note).toBe("Returned with a full tank");
    });

    it("each step belongs to one side", async () => {
      const { rent } = await newRequest();
      await act(renter, rent.id, "confirm").expect(403);
      await act(renter2, rent.id, "cancel").expect(403);
      await act(owner, rent.id, "confirm").expect(200);
      await act(renter, rent.id, "handover").expect(403);
      await act(owner, rent.id, "handover").expect(200);
      await act(owner, rent.id, "end").expect(403);
    });

    it("steps cannot be skipped or undone", async () => {
      const { rent } = await newRequest();
      await act(owner, rent.id, "handover").expect(409);
      await act(renter, rent.id, "end").expect(409);
      await act(owner, rent.id, "decline").expect(200);
      const res = await act(owner, rent.id, "confirm").expect(409);
      expect(res.body.message).toBe("Cannot confirm a rent with status DECLINED");
    });

    it("cancel works before the handover only, and frees the post", async () => {
      const { post, rent } = await newRequest();
      await act(owner, rent.id, "confirm").expect(200);
      await act(renter, rent.id, "cancel").expect(200);
      expect(await rentStatusOf(post.id)).toBe("OPEN");

      const next = await newRequest();
      await act(owner, next.rent.id, "confirm").expect(200);
      await act(owner, next.rent.id, "handover").expect(200);
      await act(renter, next.rent.id, "cancel").expect(409);
    });

    it("unknown ids, bad ids and long notes are refused", async () => {
      await act(owner, NOBODY, "confirm").expect(404);
      await act(owner, "abc", "confirm").expect(400);
      const { rent } = await newRequest();
      await act(owner, rent.id, "confirm", { note: "x".repeat(501) }).expect(400);
    });
  });

  describe("no double booking", () => {
    it("confirming one request declines the others on the same days", async () => {
      const post = await createPost(app, owner);
      const book = (user: TestUser, from: number, to: number) => ask(user, { post_id: post.id, start_date: dayFromToday(from), end_date: dayFromToday(to) });
      const first = (await book(renter, 1, 5)).body;
      const clash = (await book(renter2, 4, 6)).body;
      const later = (await book(renter2, 8, 9)).body;

      await act(owner, first.id, "confirm").expect(200);
      expect((await see(renter2, `/rents/${clash.id}`)).body.status).toBe("DECLINED");
      expect((await see(renter2, `/rents/${later.id}`)).body.status).toBe("PENDING");

      const res = await book(renter2, 5, 5);
      expect(res.status).toBe(409);
      expect(res.body.message).toBe("These dates are already booked");
    });

    it("shows the booked dates to everyone, without names", async () => {
      const { post, rent } = await newRequest(2, 4);
      expect((await http().get(`/posts/${post.id}/booked-dates`).expect(200)).body).toEqual([]);
      await act(owner, rent.id, "confirm").expect(200);
      expect((await http().get(`/posts/${post.id}/booked-dates`)).body).toEqual([
        { start_date: dayFromToday(2), end_date: dayFromToday(4) },
      ]);
    });
  });

  describe("privacy", () => {
    it("only the two sides and an admin can open a rent", async () => {
      const { rent } = await newRequest();
      await see(renter2, `/rents/${rent.id}`).expect(403);
      await see(renter2, `/rents/${rent.id}/history`).expect(403);
      expect((await see(admin, `/rents/${rent.id}`).expect(200)).body.actions).toEqual([]);
    });

    it("phone and email open up only after the rent is confirmed", async () => {
      const { rent } = await newRequest();
      await see(renter, `/rents/${rent.id}/contact`).expect(403);
      await act(owner, rent.id, "confirm").expect(200);
      expect((await see(renter, `/rents/${rent.id}/contact`)).body).toMatchObject({ phone: owner.phone, email: owner.email });
      expect((await see(owner, `/rents/${rent.id}/contact`)).body).toMatchObject({ phone: renter.phone });
      await see(admin, `/rents/${rent.id}/contact`).expect(403);
    });

    it("the audit log is read only and for admins", async () => {
      await see(renter, "/rent-status-history").expect(403);
      expect((await see(admin, "/rent-status-history").expect(200)).body.length).toBeGreaterThan(0);
      await http().post("/rent-status-history").set(bearer(renter)).send({}).expect(404);
    });
  });

  it("a request nobody answered in time expires by itself", async () => {
    const { rent } = await newRequest();
    await db.query(`UPDATE rents SET start_date = $2 WHERE id = $1`, [rent.id, dayFromToday(-1)]);
    await act(owner, rent.id, "confirm").expect(409);

    const mine = (await see(renter, "/rents/my")).body;
    expect(mine.find((r: any) => r.id === rent.id)).toMatchObject({ status: "EXPIRED", actions: [] });
  });
});
