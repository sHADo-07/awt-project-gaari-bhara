# How we work

## One change, step by step

1. Take the newest `main` and make a branch: `git switch -c posts`.
2. Change only your own part. If you need something in another part, ask its owner.
3. Run the checks below.
4. Push the branch and open a pull request. Write what changed and how you tested it.
5. Another member reads it and approves it. Nobody approves their own work.
6. Merge only when the checks on GitHub are green. Never push straight to `main`.

## Checks before a pull request

```bash
cd backend
pnpm lint
pnpm build
pnpm test

cd ../frontend
pnpm lint
pnpm build
pnpm test     # the backend must be running
```

## Code rules

- Clear names, small functions, one job for each file.
- A comment says why, not what.
- One rule lives in one place. Example: the password rule is only in `password.rule.ts`.
- Check every input in a DTO. Check every role in the API, not only on the page.
- Change a table with a new migration. Never edit an old one.
- A new feature or a fixed bug comes with a test.
- Before you add a package, ask: do we really need it?
- Never commit `.env`, passwords, tokens or real personal data.

Commit messages are short and say what the commit does: `Add login limit`.

## Who owns what

| Part                               | Owner           |
| ---------------------------------- | --------------- |
| Base, accounts, dashboard, admin   | Sadat Hossain   |
| Posts, feed, categories, districts | Arikh Bin Eden  |
| Rents, rent history, reviews       | Adila Mujtaba   |
| Chat                               | Arijit Paul Dip |

GitHub reads the same list from [`.github/CODEOWNERS`](.github/CODEOWNERS).

## Use of AI

All four parts were built with help from Claude, an AI tool by Anthropic. The owner of a part is responsible for it: read every file, test it, and be able to explain it. Write the AI help in the project report too.

- Do not give an AI tool passwords, tokens or real personal data.
- AI code gets the same tests and the same review as our own code.
- Do not remove a test only to make the checks green.
