# Gaari Bhara Backend

Gaari Bhara is a vehicle rental marketplace for Bangladesh. Owners post vehicles they want to rent out, renters post what they need, both sides chat about a post, and then they move the rent step by step from request to return. After the rent ends, both sides can leave a review.

Gaari Bhara does not handle money. The owner and the renter agree on the price in chat and pay each other directly.

This repository is the REST API, built for **CSC4161 Advance Programming in Web Technology** at AIUB by **Team 07**.

## Team

| Member               | Module                                                     |
| -------------------- | ---------------------------------------------------------- |
| Sadat Hossain (lead) | Registration, login, users, admin users, shared foundation |
| Arikh Bin Eden       | Posts, feed, images, categories and districts              |
| Adila Mujtaba        | Rents, rent status history, reviews                        |
| Arijit Paul Dip      | Chat: conversations, messages, read marks                  |

## Tech stack

- **Node.js 22**, **TypeScript**, **NestJS 11**
- **PostgreSQL 16** with **TypeORM** (hand-written migrations)
- **JWT** login with **bcrypt** password hashing
- **class-validator** for request validation
- **@nestjs/throttler** and **helmet** for request limits and safe headers
- **Swagger** for API documentation
- **Jest** and **Supertest** for end-to-end tests

## Features

- Sign up as a **RENTER** or an **OWNER**, log in, log out, change password, edit profile
- Role-based access with guards (**RENTER**, **OWNER**, **ADMIN**)
- Owners post **OFFER**s, renters post **REQUEST**s, with search, filters, pages and up to 5 images per post
- Private chat between two users about a post
- Rent flow: **PENDING → CONFIRMED → ONGOING → ENDED**, with a status history for every change
- No double booking: the database blocks two confirmed rents of the same vehicle on overlapping dates
- Reviews after a rent ends, one per person, rating 1 to 5, with an average per user
- Admin tools: list, suspend and restore users; hide posts and reviews
- One error format for every response, and a request ID on every request

## Getting started

### 1. What you need

- Node.js 22 or newer
- pnpm (`npm install -g pnpm`)
- PostgreSQL 16 or newer, installed locally or run with Docker

### 2. Install

```bash
git clone https://github.com/sHADo-07/awt-project-gaari-bhara.git
cd awt-project-gaari-bhara/backend
pnpm install
```

### 3. Set up the environment

Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

Then open `.env` and change at least these:

| Variable                                | What to put                                       |
| --------------------------------------- | ------------------------------------------------- |
| `DB_USER`, `DB_PASSWORD`, `DB_DATABASE` | Your PostgreSQL user, password and database name  |
| `JWT_BEARER_SECRET`                     | Your own long random text. The example is refused |

To make a random secret:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Email is optional. If `MAILER_HOST` is empty, emails are only written to the log.

### 4. Create the database

**Option A: Docker** (matches `.env.example`)

```bash
docker compose up -d
```

**Option B: Local PostgreSQL** (in psql or pgAdmin)

```sql
CREATE USER gaari WITH PASSWORD 'gaari_dev_password' CREATEDB;
CREATE DATABASE gaari_bhara OWNER gaari;
```

`CREATEDB` is needed because the tests create their own `gaari_bhara_test` database.

### 5. Build the tables and add demo data

```bash
pnpm db:setup
```

This makes all 11 tables and adds demo users, posts, rents, reviews and chats. `pnpm db:reset` deletes everything and does it again.

After a `git pull`, just start the app. In development it makes the new tables by itself.

### 6. Run

```bash
pnpm start:dev
```

- API: `http://localhost:5000`
- Swagger: **`http://localhost:5000/api`**
- Health check: `http://localhost:5000/health`

## Demo accounts

All demo accounts use the password **`Demo@12345`**.

| Email                                         | Role   |
| --------------------------------------------- | ------ |
| admin@gaaribhara.test                         | ADMIN  |
| owner1@gaaribhara.test, owner2@…, owner3@…    | OWNER  |
| renter1@gaaribhara.test, renter2@…, renter3@… | RENTER |

## Using the API

1. Call `POST /auth/login` and copy the `accessToken` from the response.
2. In Swagger, click **Authorize** and paste the token. In Postman, use **Bearer Token**.
3. Every protected route now works as that user.

The token lasts 1 hour (`JWT_TTL`). After `POST /auth/logout`, all tokens of that user stop working at once, on every device.

## Main routes

The full list, with request and response examples, is in Swagger at `/api`.

**Auth and users**

| Method     | Path                                                   | Access    |
| ---------- | ------------------------------------------------------ | --------- |
| POST       | `/auth/register`                                       | Public    |
| POST       | `/auth/login`                                          | Public    |
| POST       | `/auth/logout`                                         | Logged in |
| PATCH      | `/auth/password`                                       | Logged in |
| GET, PATCH | `/users/me`                                            | Logged in |
| GET        | `/admin/users`, `/admin/users/:id`                     | Admin     |
| PATCH      | `/admin/users/:id/suspend`, `/admin/users/:id/restore` | Admin     |
| DELETE     | `/admin/users/:id`                                     | Admin     |

**Posts and catalog**

| Method     | Path                                                               | Access                          |
| ---------- | ------------------------------------------------------------------ | ------------------------------- |
| GET        | `/categories`, `/districts`                                        | Public                          |
| GET        | `/posts`, `/posts/:id`                                             | Public                          |
| GET        | `/posts/mine`                                                      | Logged in                       |
| POST       | `/posts`                                                           | Owner (OFFER), Renter (REQUEST) |
| PATCH      | `/posts/:id`, `/posts/:id/close`                                   | Post author                     |
| POST       | `/posts/:id/images`                                                | Post author                     |
| DELETE     | `/posts/:id/images/:imageId`                                       | Post author                     |
| GET, PATCH | `/admin/posts`, `/admin/posts/:id/hide`, `/admin/posts/:id/unhide` | Admin                           |

**Chat**

| Method             | Path                  | Access                                                     |
| ------------------ | --------------------- | ---------------------------------------------------------- |
| POST               | `/conversations`      | Logged in. Opens the chat about a post, or makes a new one |
| GET                | `/conversations`      | Logged in. My inbox with last message and unread count     |
| GET                | `/conversations/:id`  | Chat member                                                |
| POST               | `/messages`           | Chat member                                                |
| GET                | `/messages`           | Chat member. `?conversation_id=`, `after=`, `before=`      |
| GET, PATCH, DELETE | `/messages/:id`       | Chat member reads, only the sender changes                 |
| POST, GET          | `/conversation_reads` | Chat member. How far I have read                           |

**Rents and reviews**

| Method | Path                                                                                         | Access                                    |
| ------ | -------------------------------------------------------------------------------------------- | ----------------------------------------- |
| POST   | `/rents`                                                                                     | Renter on an OFFER, owner on a REQUEST    |
| GET    | `/rents/my`                                                                                  | Logged in                                 |
| GET    | `/rents/:id`, `/rents/:id/history`                                                           | The owner or renter of the rent, or admin |
| GET    | `/rents/:id/contact`                                                                         | The owner or renter, after CONFIRMED      |
| POST   | `/rents/:id/confirm`, `/rents/:id/decline`                                                   | Post author                               |
| POST   | `/rents/:id/cancel`                                                                          | Owner or renter, before handover          |
| POST   | `/rents/:id/handover`                                                                        | Owner                                     |
| POST   | `/rents/:id/end`                                                                             | Renter                                    |
| GET    | `/posts/:id/booked-dates`                                                                    | Public, dates only                        |
| GET    | `/rent-status-history`, `/rent-status-history/rent/:id`                                      | Admin                                     |
| POST   | `/reviews`                                                                                   | Owner or renter of an ENDED rent          |
| GET    | `/reviews`, `/reviews/:id`, `/reviews/rent/:id`, `/reviews/subject/:id`, `/reviews/post/:id` | Public                                    |
| GET    | `/reviews/subject/:id/average`, `/reviews/post/:id/average`                                  | Public                                    |
| PATCH  | `/reviews/:id/hide`                                                                          | Admin                                     |

A request that nobody answers before its first day becomes EXPIRED.

## Errors

Every error has the same shape. A stack trace is never sent to the client.

```json
{
  "statusCode": 409,
  "error": "Conflict",
  "message": "This email is already registered",
  "path": "/auth/register",
  "timestamp": "2026-11-23T10:00:00.000Z"
}
```

| Code | Meaning                                                                             |
| ---- | ----------------------------------------------------------------------------------- |
| 400  | Wrong input. The message says which field.                                          |
| 401  | Not logged in, or the token is wrong, expired or logged out                         |
| 403  | Logged in, but not allowed (wrong role, not yours, or suspended)                    |
| 404  | Not found                                                                           |
| 409  | Clash with existing data (duplicate value, dates already booked, wrong status step) |
| 429  | Too many wrong passwords (wait 5 minutes) or too many requests (wait 1 minute)      |

## Tests

```bash
pnpm test
```

The tests run against a real PostgreSQL database named after `DB_DATABASE` with `_test` at the end (for example `gaari_bhara_test`). It is created automatically and wiped on every run, so your main data is never touched.

| File                                        | What it checks                                               |
| ------------------------------------------- | ------------------------------------------------------------ |
| `auth.e2e-spec.ts`, `users.db.e2e-spec.ts`  | Registration, login, guards, logout, profile, admin users    |
| `login-limit.spec.ts`                       | The wait after 5 wrong passwords                             |
| `posts.e2e-spec.ts`, `posts.db.e2e-spec.ts` | Posts, feed, images, admin hide                              |
| `rents.e2e-spec.ts`, `rents.db.e2e-spec.ts` | The status flow, who may do what, no double booking, privacy |
| `reviews.e2e-spec.ts`                       | Who can review, averages, admin hide                         |
| `chat.e2e-spec.ts`, `chat.db.e2e-spec.ts`   | Opening a chat, messages, unread counts, read marks          |

`pnpm test:complete` checks that all parts of the project are joined: every table, one route of each module, and that the migrations can be undone.

## Project structure

```text
src/
├── common/         guards, decorators, error filter, password rule, request logger
├── config/         environment settings (checked when the app starts)
├── database/
│   ├── migrations/ the SQL that builds every table
│   └── seeders/    demo users, posts, rents and chats
├── modules/
│   ├── auth/       register, login, logout, password
│   ├── users/      profile and admin users
│   ├── catalog/    categories and districts
│   ├── post/       posts, feed, images, admin posts
│   ├── chat/       conversations, messages, read marks
│   ├── rent/       rents and the status flow
│   ├── rent_status_history/  every status change (read only)
│   └── review/     reviews and averages
├── app.module.ts
└── main.ts         app start, Swagger, CORS, uploads
test/               end-to-end tests
```

## Useful scripts

| Command                   | What it does                  |
| ------------------------- | ----------------------------- |
| `pnpm start:dev`          | Run with auto-reload          |
| `pnpm build`              | Compile to `dist/`            |
| `pnpm start:prod`         | Run the compiled app          |
| `pnpm test`               | Run all end-to-end tests      |
| `pnpm lint`               | Check the code                |
| `pnpm format`             | Format the code with Prettier |
| `pnpm migration:run`      | Apply new migrations          |
| `pnpm migration:rollback` | Undo the last migration       |
| `pnpm db:setup`           | Build tables, add demo data   |
| `pnpm db:reset`           | Empty the database and set up |
| `pnpm seed:users`         | Add the demo users            |
| `pnpm seed:posts`         | Add demo posts with images    |
