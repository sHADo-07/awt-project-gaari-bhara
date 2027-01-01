# Quality plan

## What must always work

Register, login, logout, change password, roles, suspend a user, no double booking, private phone number, and private chat.

## Tests for accounts and the base (Part 1)

| We need                                                          | The test that proves it                                      |
| ---------------------------------------------------------------- | ------------------------------------------------------------ |
| A person can register as renter or owner, never as admin         | `auth.e2e-spec.ts`: register                                 |
| Bad, common, or already used values are refused                  | `auth.e2e-spec.ts`: register, `account.spec.ts`              |
| The password is never shown, and saved only as a hash            | `auth.e2e-spec.ts`: register, admin users                    |
| A wrong password and an unknown email look the same              | `auth.e2e-spec.ts`: login                                    |
| 5 wrong passwords, then a wait                                   | `login-limit.spec.ts`, `auth.e2e-spec.ts`, `account.spec.ts` |
| Logout works at once, on all devices, and after a restart        | `auth.e2e-spec.ts`: logout, `account.spec.ts`                |
| A new password ends the old login                                | `auth.e2e-spec.ts`: change password                          |
| Guests and wrong roles are stopped, by the API and the page      | `auth.e2e-spec.ts`: guard, `account.spec.ts`                 |
| An admin can suspend and restore, but not themselves or an admin | `auth.e2e-spec.ts`: admin users, `account.spec.ts`           |
| The database itself refuses double emails and bad phones         | `users.db.e2e-spec.ts`                                       |
| Login and register fit a phone screen                            | `account.spec.ts`                                            |

The other parts have their tests in files with the name of the part: `posts`, `rents`, `reviews`, `chat`.

## Kinds of tests

| Kind     | Tool             | Command                                             |
| -------- | ---------------- | --------------------------------------------------- |
| Unit     | Jest             | `pnpm test login-limit` in `backend`                |
| API      | Jest, Supertest  | `pnpm test` in `backend`                            |
| Database | Jest, PostgreSQL | `pnpm test` in `backend`, files with `.db.`         |
| Browser  | Playwright       | `pnpm test` in `frontend`, with the backend running |
| Joined   | Jest             | `pnpm test:complete` in `backend`                   |

The backend tests use their own database (`gaari_bhara_test`). They never touch your data.

## A change is done when

- [ ] it does what was asked, and nothing else
- [ ] lint, build and tests pass
- [ ] a new rule has a new test
- [ ] another member has read it
- [ ] the README or these documents are still true
- [ ] what was not tested is written in the pull request

## What we did not test

- Many users at the same time (load test)
- Browsers other than Chrome
- A screen reader. Labels, headings and keyboard focus are there, but nobody checked the whole site with one
- A real server on the internet
