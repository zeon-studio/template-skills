# Project Architecture (Web App)

> For web apps built from Authplate. For websites, use the files directly in `references/`.

```text
├── migrations/                 # Prisma migrations and snapshots (committed)
├── public/                     # Images and generated llms files
├── scripts/                    # jsonGenerator, llmsGenerator, removeDarkmode
├── tests/                      # Vitest: contract/, routes/, services/
├── prisma.config.ts
├── next.config.ts
└── src/
    ├── app/
    │   ├── (auth)/             # /signin, /signup, /forgot-password
    │   ├── (dashboard)/        # /dashboard/*, sidebar layout with session check
    │   ├── (protected)/        # Login required, no sidebar; contains the homepage (/)
    │   ├── [regular]/          # Pages from src/content/pages/
    │   ├── about/ blog/ contact/
    │   ├── actions/            # Server Actions: user, subscriptions, sender (email)
    │   └── api/auth/[...all]/  # Better Auth endpoints
    ├── config/                 # config.json, menu.json, social.ts, pricing.ts
    ├── content/                # Markdown content
    ├── hooks/
    ├── layouts/                # components/ (ui/, Form/), partials/, helpers/, shortcodes/
    ├── lib/                    # auth/, prisma.ts, env.ts, contentParser.ts, validation/, utils/
    ├── prisma/                 # contract.prisma and its generated files
    ├── proxy.ts                # Early redirect for signed-out users
    └── styles/                 # theme.css, variables.css, main.css, …
```

## Data flow

- **Public page:** `src/content/*.md` → `src/lib/contentParser.ts` → `page.tsx` → components in `src/layouts/`.
- **App screen:** `src/proxy.ts` (cookie check) → layout and page (`getServerAuth()`) → query or Server Action in `src/app/actions/` → `db` from `src/lib/prisma.ts`.
- **Sign-in:** form → method in `auth-client.ts` → `/api/auth/*` → `auth.ts` → database.

## Generated files (never edit)

| File | Created by |
| --- | --- |
| `src/prisma/contract.json`, `contract.d.ts` | `pnpm db:generate`, `db:plan`, or `db:push` (committed) |
| `.json/` | `pnpm generate-json`, `dev`, or `build` (gitignored) |
| `public/llms.txt`, `public/llms-full.txt`, `public/**/*.md` | `pnpm generate-llms` or `build` (gitignored) |

## Edit with care

- `src/styles/variables.css` maps the colors of `theme.css` to Tailwind. Change it only to add a new token.
- `src/lib/contentParser.ts` depends on the folder layout of `src/content/`.
- `src/proxy.ts` and `src/lib/auth/` affect every protected page. Run `pnpm test:routes` after a change.

## Deployment

The app needs a Node.js server and a PostgreSQL database. It can't be exported as a static site, so GitHub Pages and static-only hosting don't work. Set all environment variables on the host, set `BETTER_AUTH_URL` to the live URL, add the live callback URLs at Google and GitHub, and run `pnpm db:migrate:prod` for the production database. The repository includes a `Dockerfile` and `netlify.toml`.
