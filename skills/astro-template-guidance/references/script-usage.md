# Script Usage

This reference covers the package manager (pnpm), common commands, and custom Node.js scripts in Astro templates.

> [!IMPORTANT]
> **Script Verification Required:** Because this skill is used across multiple templates, the scripts and commands below are **EXAMPLES**. Scripts may be missing, renamed, or behave differently in a given repo. **Always read `package.json` and inspect `scripts/` before executing commands or assuming behavior.**

## Package Manager: pnpm

Themefisher templates use **pnpm**. Run every install and script with pnpm:

- Install / add packages: `pnpm install`, `pnpm add <pkg>`, `pnpm add -D <pkg>` (never hand-write versions).
- Scripts: `pnpm dev`, `pnpm build`, `pnpm <script>`.
- One-off CLIs: `pnpm dlx <tool>` (or `pnpm exec <tool>` for an installed binary) instead of `npx`.
- **Never** use `npm install`, `npm run`, `npx`, `yarn`, or `bun` in these templates.
- If the repo has `package-lock.json`, `yarn.lock`, or `bun.lock`/`bun.lockb` instead of `pnpm-lock.yaml`, or `package.json` → `packageManager` names another tool, don't mix managers silently: tell the user and ask before switching it to pnpm (`pnpm import`, then remove the old lockfile).

## Example Commands (Verify in `package.json`)

### `pnpm dev`

Starts the local development server.

- **What it does**: Typically runs `astro dev` alongside watch scripts — `themeGenerator.js --watch` to regenerate CSS variables when `theme.json` changes, and `jsonGenerator.js` to keep the search index up to date.

### `pnpm build`

Compiles the application for production.

- **What it does**: Runs generator scripts (`themeGenerator.js`, `jsonGenerator.js`) before `astro build`, followed by `llmsGenerator.js`, which writes `llms.txt`, `llms-full.txt`, and one `.md` file per page. `pnpm generate-llms` runs only that generator, on an existing build. See `references/llms-txt.md`.

### `pnpm check`

Runs Astro's TypeScript and content-collection checker (`astro check`).

### `pnpm remove-darkmode`

Optional utility script in templates that include it: runs `scripts/removeDarkmode.js` and formats the codebase to strip dark mode support permanently (confirm with the user before running).

### `pnpm remove-multilang`

Multilingual repos only (runs `scripts/removeMultilang.js`, then formats). Keeps English only: rewrites `language.json`, deletes the other languages' `src/content/<collection>/<contentDir>/` folders, `menu.<lang>.json`, and `src/i18n/<lang>.json`. The `[...lang]` multilingual structure stays; it does **not** convert the repo to the single-language layout. Destructive and permanent, so confirm with the user before running.

## The `scripts/` Directory

- **`themeGenerator.js`**: Reads `src/config/theme.json` and emits CSS variables into `src/styles/generated-theme.css`.
- **`jsonGenerator.js`**: Reads the blog folder (`src/content/blog/`) and writes `.json/posts.json` and `.json/search.json` for the search modal. In multilingual repos it loops every language in `language.json`, reads `src/content/<folder>/<contentDir>/`, and tags each entry with `lang`.
- **`llmsGenerator.js`**: Converts the built pages to `llms.txt`, `llms-full.txt`, and one `.md` file per page in `dist/`, based on `config.json` → `llms`. See `references/llms-txt.md`.

## Common Mistakes / What NOT to do

- **DO NOT** run bare `npx astro dev` or `astro build` when `package.json` wraps generator scripts — doing so skips `themeGenerator.js` and `jsonGenerator.js`, leaving CSS tokens stale and search broken.
- **DO NOT** manually edit generated outputs (`search.json`, `generated-theme.css`, `llms.txt`, `llms-full.txt`, per-page `.md`); they are overwritten on the next run. Edit the source config or content files instead.
