# Detect Project Type and Language Mode

## 1. Website or web app

Do this first. It decides which references apply.

| Signal | Website (Nextplate, Themefisher themes) | Web app (Authplate) |
| --- | --- | --- |
| `better-auth` in `package.json` | absent | present |
| `src/lib/auth/auth.ts` | absent | present |
| `src/prisma/`, `prisma.config.ts` | absent | present |
| Colors | `src/config/theme.json` | `src/styles/theme.css` |
| Routes | `src/app/` or `src/app/[locale]/` | also `src/app/(auth)/`, `(dashboard)/`, `(protected)/` |
| References to use | `references/website/` | `references/webapp/` |

- `better-auth` and `src/lib/auth/auth.ts` together mean **web app**. `theme.json` without them means **website**.
- `src/proxy.ts` is not a signal; multilingual websites have one too.

**Ask the user** when there is no project yet, or when the signals are missing or disagree (for example another auth library, or `better-auth` next to `theme.json`):

> Is this a website or a web app?
>
> - **Website:** people visit to read, browse, and get in touch.
> - **Web app:** people sign up, log in, and use their own account or dashboard.

Use an interactive question if the tool has one. Skip it if the user already said which one it is. For a new project, a website starts from [Nextplate](https://github.com/zeon-studio/nextplate) and a web app from [Authplate](https://github.com/zeon-studio/authplate).

**The user wants accounts or a dashboard in an existing website:** don't add them silently. Explain that Authplate already includes them, and ask whether to move the site's content and design there or to add accounts to the current project.

**Web app:** stop here and use `references/webapp/`. Authplate has one language and no multilingual branch; adding languages is a project of its own, so agree on it with the user first.

## 2. Language mode (websites only)

Next.js websites ship in two code structures. The same logical file lives at a different path in each, and the content helpers resolve paths differently. **Detect the mode before reading or editing any route, content, menu, or component file.**

### Detection

Check these signals in the target repo:

| Signal | Single-language (`main` branch) | Multilingual (`multilingual` branch) |
| --- | --- | --- |
| `next-intl` in `package.json` | absent | present |
| `src/i18n/routing.ts`, `src/i18n/request.ts` | absent | present |
| `src/proxy.ts` (next-intl middleware) | absent | present |
| `config.json` → `internationalization` | absent | `defaultLocale`, `locales`, `enablePageLocaleFallback`, `enableRTL` |
| Menu file | `src/config/menu.json` | `src/config/menu.<locale>.json` (one per locale) |
| UI strings | hardcoded in components or `config.json` | `src/i18n/<locale>.json` (one per locale) |
| Routes | `src/app/layout.tsx`, `src/app/page.tsx`, `src/app/blog/...` | `src/app/[locale]/layout.tsx`, `src/app/[locale]/page.tsx`, `src/app/[locale]/blog/...` |
| Content | `src/content/<collection>/*.md` | `src/content/<locale>/<collection>/*.md` (e.g. `en/blog/`) |

- A `src/app/[locale]/` folder **or** `src/i18n/routing.ts` means **multilingual**.
- Neither means **single-language**.
- If the signals disagree (for example `next-intl` is installed but routes are flat), the repo is half-converted. Tell the user what you found and ask before editing.

### What to read next

- **Single-language:** follow the files in `references/website/` as written. Do not add `next-intl`, `[locale]`, `src/i18n/`, `src/proxy.ts`, `menu.<locale>.json`, or locale folders under `src/content/`. A single-language project must keep the `main` branch structure.
- **Multilingual:** read `references/website/i18n-guidance.md` first. Its paths, helper signatures, and routing rules **override** the single-language examples in the other `references/website/` files (content paths, `menu.json`, `src/app/` locations, `setRequestLocale`, translations, and links).

### Switching modes

- **Never convert between modes on your own.** Only convert when the user explicitly asks.
- Single-language → multilingual: follow "Adding i18n to a single-language project" in `references/website/i18n-guidance.md`. If the project is still close to the starter, starting from the template's `multilingual` branch is usually safer than converting by hand.
- Multilingual → single-language: Nextplate has no `remove-multilang` script. Recommend starting from the `main` branch; to keep one language inside the multilingual structure instead, reduce `internationalization.locales` to one entry and delete the other locale's `src/content/<locale>/`, `menu.<locale>.json`, and `src/i18n/<locale>.json` only after the user confirms.
