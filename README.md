# Gaari Bhara

A vehicle rental marketplace for Bangladesh. Owners offer cars, bikes and microbuses, renters post what they need, they agree the price in chat, and nobody can book the same days twice.

CSC4161 final project, Team 07, AIUB.

| Member               | Part                                                              |
| -------------------- | ----------------------------------------------------------------- |
| Sadat Hossain (lead) | Shared base, registration, login, profile, dashboard, admin users |
| Arikh Bin Eden       | Categories, districts, posts, photos, feed, admin posts           |
| Adila Mujtaba        | Rents, status history, reviews                                    |
| Arijit Paul Dip      | Conversations, messages, read marks, inbox and chat               |

| Folder                 | What it is                                  |
| ---------------------- | ------------------------------------------- |
| [`backend`](backend)   | The API: NestJS 11, PostgreSQL 16, TypeORM  |
| [`frontend`](frontend) | The website: Next.js 16, React 19, Tailwind |

## Run it

You need Node 22 or newer, pnpm and PostgreSQL 16 or newer.

Make the database once, in pgAdmin or psql:

```sql
CREATE USER gaari WITH PASSWORD 'gaari_dev_password' CREATEDB;
CREATE DATABASE gaari_bhara OWNER gaari;
```

Terminal 1. After the `cp` line, open `.env` and write your own long random text in `JWT_BEARER_SECRET`. The app does not start with the example text.

```bash
cd backend
pnpm install
cp .env.example .env
pnpm db:setup
pnpm start:dev
```

Terminal 2:

```bash
cd frontend
pnpm install
cp .env.example .env.local
pnpm dev
```

Open http://localhost:3000. The password of every demo account is `Demo@12345`.

| Role   | Email                   |
| ------ | ----------------------- |
| Admin  | admin@gaaribhara.test   |
| Owner  | owner1@gaaribhara.test  |
| Renter | renter1@gaaribhara.test |

## Test it

```bash
cd backend
pnpm test            # API and database tests
pnpm test:complete   # are all four parts joined?

cd ../frontend
pnpm test            # browser tests, with the backend running
```

GitHub runs the backend tests, lint and build again for every push.

## Read more

| Document                              | What it tells you                           |
| ------------------------------------- | ------------------------------------------- |
| [Backend README](backend/README.md)   | All routes, errors, scripts and tests       |
| [Frontend README](frontend/README.md) | All pages, folders and how login works      |
| [Architecture](docs/ARCHITECTURE.md)  | The big picture and who owns which table    |
| [Decisions](docs/DECISIONS.md)        | Why we built it this way                    |
| [Quality plan](docs/QUALITY_PLAN.md)  | What we test, how, and what we did not test |
| [Security](SECURITY.md)               | Our safety rules, and what is not done yet  |
| [How we work](CONTRIBUTING.md)        | Branches, reviews, code rules and use of AI |
