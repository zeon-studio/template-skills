# Script Usage

This reference covers package manager detection, common commands, and custom Node.js scripts in Next.js templates.

> [!IMPORTANT]
> **Script Verification Required:** Because this skill is used across multiple templates, the scripts and commands below are **EXAMPLES**. Scripts may be missing, renamed, or behave differently in a given repo. **Always read `package.json` and inspect `scripts/` before executing commands or assuming behavior.**

## Package Manager Detection

Detect `<pm>` before running any command rather than assuming `pnpm`:

1. Check `package.json` for a `"packageManager"` field (authoritative if present).
2. Otherwise check the project root for a lockfile:
   - `pnpm-lock.yaml` → `pnpm`
   - `package-lock.json` → `npm`
   - `yarn.lock` → `yarn`
   - `bun.lock` / `bun.lockb` → `bun`
3. If no lockfile exists yet, default to `pnpm`.

Remember that `npm` requires `npm run <script>` for custom scripts, while `pnpm`, `yarn`, and `bun` accept `<pm> <script>`.

## Example Commands (Verify in `package.json`)

### `<pm> dev`

Starts the local development server.

- **What it does**: Typically runs `next dev` alongside watch scripts — `themeGenerator.mjs --watch` to hot-reload CSS variables when `theme.json` changes, and `jsonGenerator.mjs` to keep the search index up to date.

### `<pm> build`

Compiles the application for production.

- **What it does**: Runs generator scripts (`themeGenerator.mjs`, `jsonGenerator.mjs`) before `next build`.

### `postbuild`

Runs automatically after `<pm> build` when defined in `package.json`.

- **What it does**: Often runs `next-sitemap` for XML sitemaps and `node scripts/llmsGenerator.mjs` to generate `llms.txt` / `llms-full.txt`.

### `<pm> remove-darkmode`

Optional utility script in templates that include it: runs `scripts/removeDarkmode.mjs` and formats the codebase to strip dark mode support permanently (confirm with the user before running).

## The `scripts/` Directory

- **`themeGenerator.mjs`**: Reads `src/config/theme.json` and emits CSS variables into `src/styles/generated-theme.css`.
- **`jsonGenerator.mjs`**: Scans searchable markdown folders (`config.json` → `settings.searchable_folders`) and builds `search.json` for `<SearchModal />`.
- **`llmsGenerator.mjs`**: Generates `llms.txt` / `llms-full.txt` based on `config.json` → `llms`.

## Common Mistakes / What NOT to do

- **DO NOT** run bare `npx next dev` or `next build` when `package.json` wraps generator scripts — doing so skips `themeGenerator.mjs` and `jsonGenerator.mjs`, leaving CSS tokens stale and search broken.
- **DO NOT** manually edit generated outputs (`search.json`, `generated-theme.css`, `llms.txt`); they are overwritten on the next run. Edit the source config or content files instead.
