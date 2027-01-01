# Architecture

## The big picture

```mermaid
flowchart LR
  B[Browser] -->|pages and forms, httpOnly cookie| N[Next.js website<br>port 3000]
  N -->|JSON, Bearer token| A[NestJS API<br>port 5000]
  A -->|SQL| D[(PostgreSQL)]
  A -->|optional| M[Mail server]
  A --- U[uploads folder<br>post photos]
```

The browser never talks to the API itself. Only the Next.js server does, so the token stays away from JavaScript in the browser.

## What happens at login

1. The form checks the fields and sends them to the server action `login`.
2. The server action calls `POST /auth/login`.
3. The API counts the try, compares the password with bcrypt and returns a token.
4. Next.js saves the token in an `httpOnly` cookie.
5. On every later page, Next.js reads the cookie and sends the token to the API.
6. `AuthGuard` checks the token, the user and the `token_version`. `RolesGuard` checks the role.

## The four parts

| Part   | Backend                                 | Frontend                                         | Tables                                            |
| ------ | --------------------------------------- | ------------------------------------------------ | ------------------------------------------------- |
| Sadat  | `common`, `config`, `auth`, `users`     | login, register, profile, dashboard, admin users | `users`                                           |
| Arikh  | `catalog`, `post`                       | feed, posts, my posts, admin posts               | `categories`, `districts`, `posts`, `post_images` |
| Adila  | `rent`, `rent_status_history`, `review` | rent page, review page                           | `rents`, `rent_status_history`, `reviews`         |
| Arijit | `chat`                                  | inbox, chat room                                 | `conversations`, `messages`, `conversation_reads` |

A part writes only to its own tables. When it needs something from another part, it calls the service of that part. Example: the chat asks `UsersService` for names.

## Layers in the backend

```text
request -> logger -> guards -> DTO check -> controller -> service -> database
                                                             |
                        every error -> AllExceptionsFilter --+
```

- **Controller**: the route, who may use it, and the answer.
- **Service**: the rules of the business.
- **DTO**: which fields a request may have.
- **Entity and migration**: the table.

## How the system fails

| Problem                | What the user sees                                           |
| ---------------------- | ------------------------------------------------------------ |
| The API is off         | "Cannot reach the server. Please try again in a moment."     |
| The token has ended    | The login page with "Your session has ended"                 |
| A page breaks          | An error page with a "Try again" button                      |
| The mail server is off | Nothing. The account is made, and the error is in the log    |
| A setting is wrong     | The API does not start, and says which line of `.env` to fix |
