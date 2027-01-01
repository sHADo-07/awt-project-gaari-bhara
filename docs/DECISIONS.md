# Decisions

Why we built it this way. A new decision goes at the end. An old one is not deleted, it gets the status "Replaced".

## 1. The token lives in an httpOnly cookie

**Status:** Accepted. **Owner:** Sadat.
**Why:** In `localStorage`, any script on the page can read the token.
**So:** Next.js saves it in an `httpOnly` cookie and sends it to the API. Client components never get the token.

## 2. A number in the database ends old tokens

**Status:** Accepted, 1 January 2027. It replaces a list of blocked tokens in memory. **Owner:** Sadat.
**Why:** The list was empty again after a restart, so a logged-out token worked again. A new password also ended only one token, not the login on other devices.
**So:** `users.token_version` is written in every token. Logout, a new password and a suspend add 1. A token with an older number is refused.
**Price:** Logout works for all devices together, not for one device alone.

## 3. Wrong passwords are counted in memory

**Status:** Accepted, 1 January 2027. **Owner:** Sadat.
**Why:** Without a limit, a program can try thousands of passwords.
**So:** After 5 wrong passwords, that email waits 5 minutes. An unknown email gets the same answer, so nobody learns which emails exist.
**Price:** A restart clears the count, and two servers would count alone. Redis solves both, but one server does not need it.

## 4. bcrypt with 12 rounds

**Status:** Accepted. **Owner:** Sadat.
**Why:** A hash must be slow for somebody who steals the database, and quick enough for one login.
**So:** One check takes about a third of a second. bcrypt reads only 72 bytes, so longer passwords are refused.

## 5. We write migrations by hand

**Status:** Accepted. **Owner:** all.
**Why:** With `synchronize`, TypeORM can delete a column by mistake.
**So:** Every change is a new file in `database/migrations`, with `up` and `down`. In development the app runs new ones at the start. In production somebody runs `pnpm migration:run`.

## 6. One repository with two folders

**Status:** Proposed. The course guideline asks for two repositories. We ask the faculty.
**Why:** One pull request can change the API and the page together.
**So:** `backend` and `frontend` do not share files. They can become two repositories without a code change.
