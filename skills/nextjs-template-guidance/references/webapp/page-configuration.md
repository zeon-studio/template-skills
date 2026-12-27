# Site Configuration (Web App)

> For web apps built from Authplate. For websites, use `references/website/`.

| File | Content |
| --- | --- |
| `src/config/config.json` | Site name, URL, logo, announcement bar, feature settings, SEO defaults, `llms` |
| `src/config/menu.json` | `main` (header), `dashboard` (sidebar), `footer` |
| `src/config/social.ts` | Social links. TypeScript, because it imports the icons. |
| `src/config/pricing.ts` | Pricing tiers (`PricingTier`) and their ids (`EPackageType`) |
| `.env` | Secrets and connection settings |

There is no `theme.json`; colors and fonts are in CSS (`references/webapp/styling-and-theming.md`).

## `config.json`

- `site.base_url`: the real domain with `https://`. Used for SEO tags and `llms.txt` links.
- `settings`: `sticky_header`, `theme_switcher`, `default_theme` (`light`, `dark`, or `system`), `pagination`, `blog_folder`.
- `announcement`, `navigation_button`: turn off with `enable: false` instead of deleting the keys.
- `metadata`: SEO defaults for pages without their own title, description, or image.
- `llms`: files for AI agents (`references/webapp/llms-txt.md`).

## `menu.json`

- `main` entries take `name` and `url`. For a dropdown, add `hasChildren: true` and `children`.
- `dashboard` entries also take `icon`, a key of the `icons` object in `src/layouts/components/Icons.tsx`.

## SEO

Render `<SeoMeta />` from `@/partials/SeoMeta` with `title`, `meta_title`, `description`, and `image`. Missing values fall back to `config.json`.

**Sitemap and `robots.txt`:** Authplate 3.0.0 doesn't generate them. `next-sitemap.config.js` is there, but the package isn't installed, and the files in `public/` are old samples for `example.com`. Before launch, replace them: delete `public/sitemap*.xml` and `public/robots.txt`, then add `src/app/sitemap.ts` and `src/app/robots.ts` with the public pages only.

## Environment variables

Copy `.env.example` to `.env`. The user fills in the secrets; don't ask for them in chat.

| Variable | Purpose |
| --- | --- |
| `BETTER_AUTH_SECRET` | Signs sessions. Generate a random value. |
| `BETTER_AUTH_URL` | URL of the app, `http://localhost:3000` in development |
| `DATABASE_URL` | PostgreSQL connection string |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET` | Social sign-in |
| `SENDER_EMAIL`, `SENDER_PASSWORD` | Gmail account that sends the OTP emails |
| `RATELIMIT_WINDOW`, `RATELIMIT_MAX` | Requests allowed per number of seconds |
| `SALT_ROUND` | Listed in `.env.example`; hashing in `auth.ts` uses a fixed 10 rounds |
| `NEXT_PUBLIC_STRIPE_PUBLIC_KEY`, `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` | Only needed once you connect Stripe |

When you add a variable, also add it to `.env.example` and the schema in `src/lib/env.ts`. The variables are only validated where code imports `env` from that file, and nothing imports it by default, so a missing variable shows up as a runtime error. Variables starting with `NEXT_PUBLIC_` are visible in the browser; never use that prefix for a secret.
