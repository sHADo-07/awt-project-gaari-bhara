import { INestApplication } from "@nestjs/common";
import request from "supertest";
import { DataSource } from "typeorm";
import { bearer, createAdmin, createPost, dayFromToday, registerUser, TestUser } from "./helpers/api";
import { createTestApp } from "./helpers/app";
import { openDb, resetDatabase } from "./helpers/db";

describe("Reviews (e2e)", () => {
  let app: INestApplication;
  let db: DataSource;
  let owner: TestUser, renter: TestUser, stranger: TestUser, admin: TestUser;
  let post: { id: string; title: string };
  let rentId: string;

  const http = () => request(app.getHttpServer());
  const review = (user: TestUser, body: object) => http().post("/reviews").set(bearer(user)).send(body);
  const act = (user: TestUser, action: string) => http().post(`/rents/${rentId}/${action}`).set(bearer(user)).send({}).expect(200);

  beforeAll(async () => {
    await resetDatabase();
    app = await createTestApp();
    db = await openDb();
    owner = await registerUser(app, "OWNER", "Karim Owner");
    renter = await registerUser(app, "RENTER", "Rahim Renter");
    stranger = await registerUser(app, "RENTER", "Nusrat Renter");
    admin = await createAdmin(app, db);
    post = await createPost(app, owner);
    const res = await http().post("/rents").set(bearer(renter)).send({ post_id: post.id, start_date: dayFromToday(0), end_date: dayFromToday(1) });
    rentId = res.body.id;
  });
  afterAll(async () => {
    await app.close();
    await db.destroy();
  });

  it("is not possible before the rent has ended", async () => {
    await review(renter, { rent_id: rentId, rating: 5, comment: "Too early" }).expect(409);
    await act(owner, "confirm");
    await act(owner, "handover");
    await review(renter, { rent_id: rentId, rating: 5, comment: "Still too early" }).expect(409);
    await act(renter, "end");
  });

  it("needs a login, a rating from 1 to 5 and a comment", async () => {
    await http().post("/reviews").send({}).expect(401);
    for (const rating of [0, 6, 4.5, "five"]) {
      const res = await review(renter, { rent_id: rentId, rating, comment: "Ok" }).expect(400);
      expect(res.body.message.join(" ")).toContain("rating");
    }
    await review(renter, { rent_id: rentId, rating: 5, comment: "" }).expect(400);
    await review(renter, { rent_id: rentId, rating: 5, comment: "   " }).expect(400);
    await review(renter, { rent_id: rentId, rating: 5, comment: "x".repeat(2001) }).expect(400);
  });

  it("belongs to the two sides of the rent", async () => {
    await review(stranger, { rent_id: rentId, rating: 1, comment: "I was not there" }).expect(403);
  });

  it("each side writes one review about the other", async () => {
    const res = await review(renter, { rent_id: rentId, rating: 5, comment: "  Clean car  " }).expect(201);
    expect(res.body).toMatchObject({
      rating: 5,
      comment: "Clean car",
      author: { fullName: expect.stringContaining("Rahim") },
      subject: { id: owner.id },
      post: { id: post.id, title: post.title },
    });
    await review(owner, { rent_id: rentId, rating: 4, comment: "Came back on time" }).expect(201);
    await review(renter, { rent_id: rentId, rating: 1, comment: "Changed my mind" }).expect(409);

    const rent = await http().get(`/rents/${rentId}`).set(bearer(renter));
    expect(rent.body.reviewed_by_me).toBe(true);
  });

  it("guests can read reviews and averages", async () => {
    const list = await http().get(`/reviews/subject/${owner.id}`).expect(200);
    expect(list.body).toHaveLength(1);
    expect(JSON.stringify(list.body)).not.toContain(renter.email);

    const average = await http().get(`/reviews/subject/${owner.id}/average`).expect(200);
    expect(average.body).toEqual({ userId: owner.id, averageRating: 5, reviewCount: 1, ratingCounts: [0, 0, 0, 0, 1] });
    expect((await http().get(`/reviews/post/${post.id}`)).body).toHaveLength(2);
    expect((await http().get(`/reviews/post/${post.id}/average`)).body.averageRating).toBe(4.5);
    expect((await http().get(`/reviews/subject/${stranger.id}/average`)).body).toMatchObject({ averageRating: 0, reviewCount: 0 });
  });

  it("only an admin can hide a review, and a hidden one does not count", async () => {
    const [found] = (await http().get(`/reviews/subject/${owner.id}`)).body;
    const hide = (user: TestUser, is_hidden: unknown) => http().patch(`/reviews/${found.id}/hide`).set(bearer(user)).send({ is_hidden });

    await hide(owner, true).expect(403);
    await hide(admin, "yes").expect(400);
    await hide(admin, true).expect(200);
    await http().get(`/reviews/${found.id}`).expect(404);
    expect((await http().get(`/reviews/subject/${owner.id}/average`)).body.reviewCount).toBe(0);

    await hide(admin, false).expect(200);
    await http().get(`/reviews/${found.id}`).expect(200);
  });
});
