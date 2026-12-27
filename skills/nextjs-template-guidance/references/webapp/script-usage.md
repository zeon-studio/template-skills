# Script Usage (Web App)

> For web apps built from Authplate. For websites, use the files directly in `references/`.

Always use **pnpm**. Read `package.json` before running a script; projects may have changed them.

## First-time setup

1. `pnpm install` (check `engines.node` in `package.json` for the required Node.js version)
2. Copy `.env.example` to `.env`. The user fills in the values (`references/webapp/page-configuration.md`).
3. `pnpm db:migrate` on an empty PostgreSQL 15+ database
4. `pnpm dev`

## Scripts

| Script | What it does |
| --- | --- |
| `pnpm dev` | Generates the content index and starts the dev server |
| `pnpm build` | Content index → `next build` → `llms.txt` and `.md` files |
| `pnpm start` | Serves the last build |
| `pnpm test` | All Vitest tests. Also `test:watch`, `test:contract`, `test:routes`, `test:services`. |
| `pnpm lint`, `pnpm format` | ESLint and Prettier on `src/` |
| `pnpm db:generate` | Regenerates the contract files from the schema |
| `pnpm db:plan --name <name>` | Writes a migration for schema changes |
| `pnpm db:migrate` | Applies migrations in development |
| `pnpm db:migrate:prod` | Applies migrations in production, without changing files |
| `pnpm db:push` | Updates the database without a migration (prototyping only) |
| `pnpm db:studio` | Opens the database browser |
| `pnpm generate-json` | Rebuilds the content index in `.json/` |
| `pnpm generate-llms` | Rebuilds the `llms` files from the last build |
| `pnpm remove-darkmode` | Meant to remove dark mode from the code. In Authplate 3.0.0 it stops with `configFiles is not defined` after changing some files, so read the script and commit before running it. |

## Before you finish a change

Run `pnpm test`, `pnpm lint`, and `pnpm build`. The build needs `DATABASE_URL`.

## Common Mistakes / What NOT to do

- **DO NOT** run `next build` directly; it skips the content index and the `llms` files.
- **DO NOT** use Prisma 7 commands such as `prisma generate` or `prisma migrate dev`.
- **DO NOT** run `db:push` or `db:migrate` before checking which database `DATABASE_URL` points to.
