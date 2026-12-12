# Detect Language Mode (Single-Language vs Multilingual)

Next.js templates ship in two code structures. The same logical file lives at a different path in each, and the content helpers resolve paths differently. **Detect the mode before reading or editing any route, content, menu, or component file.**

## Detection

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

## What to read next

- **Single-language:** follow the other references in this skill as written. Do not add `next-intl`, `[locale]`, `src/i18n/`, `src/proxy.ts`, `menu.<locale>.json`, or locale folders under `src/content/`. A single-language project must keep the `main` branch structure.
- **Multilingual:** read `references/i18n-guidance.md` first. Its paths, helper signatures, and routing rules **override** the single-language examples in the other references (content paths, `menu.json`, `src/app/` locations, `setRequestLocale`, translations, and links).

## Switching modes

- **Never convert between modes on your own.** Only convert when the user explicitly asks.
- Single-language → multilingual: follow "Adding i18n to a single-language project" in `references/i18n-guidance.md`. If the project is still close to the starter, starting from the template's `multilingual` branch is usually safer than converting by hand.
- Multilingual → single-language: Nextplate has no `remove-multilang` script. Recommend starting from the `main` branch; to keep one language inside the multilingual structure instead, reduce `internationalization.locales` to one entry and delete the other locale's `src/content/<locale>/`, `menu.<locale>.json`, and `src/i18n/<locale>.json` only after the user confirms.
