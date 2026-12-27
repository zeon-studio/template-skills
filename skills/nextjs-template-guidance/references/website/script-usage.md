# Script Usage

This reference covers the package manager (pnpm), common commands, and custom Node.js scripts in Next.js templates.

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

- **What it does**: Typically runs `next dev` alongside watch scripts — `themeGenerator.mjs --watch` to hot-reload CSS variables when `theme.json` changes, and `jsonGenerator.mjs` to keep the search index up to date.

### `pnpm build`

Compiles the application for production.

- **What it does**: Runs generator scripts (`themeGenerator.mjs`, `jsonGenerator.mjs`) before `next build`.

### `postbuild`

Runs automatically after `pnpm build` when defined in `package.json`.

- **What it does**: Often runs `next-sitemap` for XML sitemaps and `node scripts/llmsGenerator.mjs` to generate `llms.txt`, `llms-full.txt`, and one `.md` file per page. `pnpm generate-llms` runs only the generator, on an existing build. See `references/website/llms-txt.md`.

### `pnpm remove-darkmode`

Optional utility script in templates that include it: runs `scripts/removeDarkmode.mjs` and formats the codebase to strip dark mode support permanently. Confirm with the user and commit first; there is no undo.

The script in Nextplate 5.9.0 leaves the build broken. On Linux, first correct `header.tsx` to `Header.tsx` in the script, or it stops at once. After running it, finish by hand:

- Remove the `ThemeSwitcher` import from `src/layouts/partials/Header.tsx`; the file it points to is deleted.
- Use only `logo` in `src/layouts/components/Logo.tsx`, and remove `logo_darkmode` from `config.json`; the dark logo is deleted too.
- Set `settings.default_theme` to `light` and `settings.theme_switcher` to `false`.
- Search `src/` for remaining `darkmode` classes, such as the one in `components.css`, then run `pnpm build`.

### `pnpm lint`, `pnpm format`, `pnpm preview`

ESLint and Prettier on `src/`, and a local server for the last build. Before you finish a change, run `pnpm lint` and `pnpm build`.

## The `scripts/` Directory

- **`themeGenerator.mjs`**: Reads `src/config/theme.json` and emits CSS variables into `src/styles/generated-theme.css`.
- **`jsonGenerator.mjs`**: Scans searchable markdown folders (`config.json` → `settings.searchable_folders`) and builds `.json/search.json` for `<SearchModal />`. In multilingual repos it loops every locale in `config.json` → `internationalization.locales`, reads `src/content/<locale>/<folder>/`, and tags each entry with `locale`.
- **`llmsGenerator.mjs`**: Converts the built pages to `llms.txt`, `llms-full.txt`, and one `.md` file per page in `public/`, based on `config.json` → `llms`. See `references/website/llms-txt.md`.
- **`llmsRoutes.mjs`**: Decides which pages are listed. Shared by the generator and `next.config.mjs`.

## Common Mistakes / What NOT to do

- **DO NOT** run bare `npx next dev` or `next build` when `package.json` wraps generator scripts — doing so skips `themeGenerator.mjs` and `jsonGenerator.mjs`, leaving CSS tokens stale and search broken.
- **DO NOT** manually edit generated outputs (`search.json`, `generated-theme.css`, `llms.txt`, `llms-full.txt`, per-page `.md`); they are overwritten on the next run. Edit the source config or content files instead.
