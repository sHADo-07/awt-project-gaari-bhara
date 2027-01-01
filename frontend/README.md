# Gaari Bhara — frontend

Website for Gaari Bhara, a vehicle rental marketplace for Bangladesh. Built with Next.js (App Router), TypeScript and Tailwind CSS. It talks to the NestJS API in [awt-project-gaari-bhara](https://github.com/sHADo-07/awt-project-gaari-bhara).

CSC4161 final project, Team 07: Sadat Hossain (lead), Arikh Bin Eden, Adila Mujtaba, Arijit Paul Dip.

## Run it

You need Node 22 or newer, pnpm, and the backend running on port 5000 with its demo data (`pnpm db:setup` in the backend).

```bash
pnpm install
cp .env.example .env.local
pnpm dev
```

Open http://localhost:3000.

Demo accounts (password `Demo@12345`):

| Role   | Email                   |
| ------ | ----------------------- |
| Admin  | admin@gaaribhara.test   |
| Owner  | owner1@gaaribhara.test  |
| Renter | renter1@gaaribhara.test |

## Pages

| Route                                         | Who can open it | Built by |
| --------------------------------------------- | --------------- | -------- |
| `/` (feed), `/posts/[id]`                     | Everyone        | Arikh    |
| `/login`, `/register`                         | Guests          | Sadat    |
| `/dashboard`                                  | Renter, Owner   | Sadat    |
| `/profile`                                    | Logged in       | Sadat    |
| `/posts/new`, `/posts/[id]/edit`, `/my-posts` | Renter, Owner   | Arikh    |
| `/rents/[id]`, `/rents/[id]/review`           | Renter, Owner   | Adila    |
| `/chats`, `/chats/[id]`                       | Renter, Owner   | Arijit   |
| `/admin`, `/admin/users`                      | Admin           | Sadat    |
| `/admin/posts`                                | Admin           | Arikh    |

## How login works

1. The login form calls the `login` server action, which sends the email and password to `POST /auth/login`.
2. The action saves the JWT in an `httpOnly` cookie, so JavaScript in the browser cannot read it.
3. `lib/api.ts` reads the cookie on the server and adds `Authorization: Bearer <token>` to each API call.
4. `proxy.ts` sends logged-out users to `/login` and keeps each role on its own pages. (Next.js 16 renamed `middleware.ts` to `proxy.ts`.)
5. Logout calls `POST /auth/logout`, deletes the cookie and goes back to `/login`. It ends the login on every device.
6. After 5 wrong passwords the API asks the person to wait 5 minutes, and the form shows that message.

## How the chat updates

The browser cannot read the token, so it asks `/api/chats/[id]/messages?after=<last id>` every 3 seconds. That route runs on our server, adds the token and asks the API for newer messages.

## Folders

```
app/
  (auth)/            login, register and their server actions
  (feed)/            the feed with search and filters
  (main)/            pages for renters and owners
  admin/             admin pages
  posts/             the public post page
  profile/           my details and password
  api/chats/         new messages for the open chat
components/
  ui/                button, field, badge, photo, pagination, empty state
  post/ rent/ review/ chat/    parts of each feature, with their forms, checks and actions
lib/                 API client, session cookie, types, formatting
e2e/                 browser tests
proxy.ts             route protection
```

Rules we follow:

- A page reads data in a server component with `api()`.
- A form checks its values with zod, then sends them with a server action. API errors come back under the right field.
- `requireUser()` in the layouts and pages checks the login and the role. The API checks both again on every request.
- Every page that loads data has a loading state, an empty state and an error state.
- The API keeps prices in poisha. Pages show them with `taka()`.

## Commands

```bash
pnpm dev      # development server
pnpm build    # production build
pnpm start    # run the production build
pnpm lint     # check the code
pnpm test     # browser tests (needs Google Chrome and a running backend)
```

The tests make their own users and posts in your database. Run `pnpm db:reset` in the backend afterwards to get the clean demo data back.
