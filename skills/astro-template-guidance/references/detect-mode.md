# Detect Language Mode (Single-Language vs Multilingual)

Astro templates ship in two code structures. The same logical file lives at a different path in each, and the content helpers take different arguments. **Detect the mode before reading or editing any page, content, menu, or component file.**

## Detection

Check these signals in the target repo:

| Signal | Single-language (`main` branch) | Multilingual (`multilingual` branch) |
| --- | --- | --- |
| `src/config/language.json` | absent | present |
| Menu file | `src/config/menu.json` | `src/config/menu.<lang>.json` (one per language) |
| UI strings | hardcoded in components or `config.json` | `src/i18n/<lang>.json` (one per language) |
| Routes | `src/pages/index.astro`, `src/pages/blog/...` | `src/pages/[...lang]/index.astro`, `src/pages/[...lang]/blog/...` |
| Content | `src/content/<collection>/*.md` | `src/content/<collection>/<contentDir>/*.md` (e.g. `blog/english/`) |
| Helper | none | `src/lib/utils/languageParser.ts` |
| `config.json` → `settings` | no language keys | `default_language`, `disable_languages`, `default_language_in_subdir` |

- `src/config/language.json` **or** a `src/pages/[...lang]/` folder means **multilingual**.
- Neither means **single-language**.
- If the signals disagree (for example `language.json` exists but routes are flat), the repo is half-converted. Tell the user what you found and ask before editing.

## What to read next

- **Single-language:** follow the other references in this skill as written. Do not add `[...lang]`, `language.json`, `menu.<lang>.json`, `src/i18n/`, or `languageParser.ts`, and do not move content into language folders. A single-language project must keep the `main` branch structure.
- **Multilingual:** read `references/i18n-guidance.md` first. Its paths, helper signatures, and routing rules **override** the single-language examples in the other references (content paths, `menu.json`, `getListPage`/`getSinglePage` arguments, page locations, and links).

## Switching modes

- **Never convert between modes on your own.** Only convert when the user explicitly asks.
- Single-language → multilingual: follow "Adding i18n to a single-language project" in `references/i18n-guidance.md`. If the project is still close to the starter, starting from the template's `multilingual` branch is usually safer than converting by hand.
- Multilingual → one language: `pnpm remove-multilang` (when the script exists) keeps only English but **keeps the multilingual structure** (`[...lang]` routes, `language.json`, `languageParser.ts`). It deletes the other languages' menus and dictionaries permanently, so confirm with the user before running it. The translated content has to be deleted by hand; see `references/script-usage.md`. It does not restore the `main` branch layout.
