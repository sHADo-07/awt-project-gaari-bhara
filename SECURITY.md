# Security

How Gaari Bhara keeps accounts and data safe, and what it does not do yet.

Found a security problem? Tell Sadat Hossain (team lead) directly. Please do not write it in a public issue first.

## Our rules

| Topic         | What we do                                                                                                       | Where                                 |
| ------------- | ---------------------------------------------------------------------------------------------------------------- | ------------------------------------- |
| Passwords     | Saved as a bcrypt hash (12 rounds). 8 to 64 characters, a letter and a number, and not a very common password    | `password.rule.ts`, `auth.service.ts` |
| Login answers | A wrong password and an unknown email get the same message and take the same time                                | `auth.service.ts`                     |
| Guessing      | 5 wrong passwords for one email, then 5 minutes of waiting. Also 100 requests a minute for each auth route       | `login-limit.service.ts`              |
| Sessions      | A token lives 1 hour. Logout, a new password and a suspend end all tokens of that user at once                   | `token_version` in `users`            |
| Cookie        | The token is in an `httpOnly`, `SameSite=Lax` cookie. It is also `Secure` in production                          | `frontend/lib/session.ts`             |
| Roles         | The API checks the login and the role on every protected request. `proxy.ts` only redirects                      | `auth.guard.ts`, `roles.guard.ts`     |
| Input         | Every request body has a DTO. An unknown field is an error, so nobody can send `role: ADMIN`                     | `app.setup.ts`, the `dto` folders     |
| SQL           | Values go in as parameters, never as text inside the SQL                                                         | services                              |
| Errors        | One error format. No stack trace goes to the user                                                                | `all-exceptions.filter.ts`            |
| Logs          | Login, logout, new password, refused access and admin actions, with user ids. No password, token, email or phone | logger `Security`                     |
| Secrets       | Only in `.env`, which is not in git. The app does not start with the example secret                              | `app.config.ts`                       |
| Packages      | Only versions that are at least 3 days old. GitHub checks for known problems                                     | `pnpm-workspace.yaml`, `checks.yml`   |

## Who may do what

| Action                           | Guest | Renter | Owner | Admin |
| -------------------------------- | ----- | ------ | ----- | ----- |
| Register as renter or owner      | Yes   | -      | -     | -     |
| See and change own profile       | No    | Yes    | Yes   | Yes   |
| See all users                    | No    | No     | No    | Yes   |
| Suspend, restore or delete users | No    | No     | No    | Yes   |
| Suspend or delete an admin       | No    | No     | No    | No    |
| Open `/admin` pages              | No    | No     | No    | Yes   |

Posts, rents, reviews and chats have their own rules. They are in the route tables of [`backend/README.md`](backend/README.md).

## Personal data

We save name, email, phone and a password hash. Another user sees the phone and the email only after a rent between the two is confirmed. The demo data is invented.

## Not done yet

| What is missing                              | Why it is fine for now                      | When to do it                           |
| -------------------------------------------- | ------------------------------------------- | --------------------------------------- |
| Login limit and request count live in memory | The project runs on one server              | Before a second server: move to Redis   |
| A stranger can make one email wait 5 minutes | The wait is short, and it stops guessing    | If it is misused: count per network too |
| No email check, no "forgot password"         | Not in the accepted proposal                | Before real users                       |
| Register says that an email is already used  | People need to know why it failed           | Together with the email check           |
| Common passwords: a short list only          | It stops the easiest guesses                | Before real users: use a big list       |
| No Content-Security-Policy on the website    | React already escapes text                  | Before real users                       |
| No backup plan and no monitoring             | There is no live server                     | When the site goes online               |
| Demo accounts have a public password         | They are refused when `NODE_ENV=production` | Never use them online                   |
