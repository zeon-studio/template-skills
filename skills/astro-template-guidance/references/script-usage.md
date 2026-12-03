# Script Usage

This reference covers package manager detection, common commands, and custom Node.js scripts in Astro templates.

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

- **What it does**: Typically runs `astro dev` alongside watch scripts — `themeGenerator.js --watch` to regenerate CSS variables when `theme.json` changes, and `jsonGenerator.js` to keep the search index up to date.

### `<pm> build`

Compiles the application for production.

- **What it does**: Runs generator scripts (`themeGenerator.js`, `jsonGenerator.js`) before `astro build`, followed by post-build generators such as `llmsGenerator.js` if configured.

### `<pm> check`

Runs Astro's TypeScript and content-collection checker (`astro check`).

### `<pm> remove-darkmode`

Optional utility script in templates that include it: runs `scripts/removeDarkmode.js` and formats the codebase to strip dark mode support permanently (confirm with the user before running).

## The `scripts/` Directory

- **`themeGenerator.js`**: Reads `src/config/theme.json` and emits CSS variables into `src/styles/generated-theme.css`.
- **`jsonGenerator.js`**: Scans searchable markdown folders (`config.json` → `settings.searchable_folders`) and builds `search.json`.
- **`llmsGenerator.js`**: Generates `llms.txt` / `llms-full.txt` based on `config.json` → `llms`.

## Common Mistakes / What NOT to do

- **DO NOT** run bare `npx astro dev` or `astro build` when `package.json` wraps generator scripts — doing so skips `themeGenerator.js` and `jsonGenerator.js`, leaving CSS tokens stale and search broken.
- **DO NOT** manually edit generated outputs (`search.json`, `generated-theme.css`, `llms.txt`); they are overwritten on the next run. Edit the source config or content files instead.
