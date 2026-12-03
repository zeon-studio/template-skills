# Git (`main` Branch), GitHub & Live Deployment Guide

Follow this guide in Phase 9 after local browser QA, Lighthouse ~100 verification, Sitepins setup, and `AGENTS.md` + template skill creation all pass.

---

## 1. Git & GitHub Setup (Always Work on `main`)

1. Ensure `.gitignore` excludes `node_modules/`, `.astro/`, `.next/`, `dist/`, `.output/`, `out/`, `.json/`, `.env*`, `.DS_Store`, and any temporary `.lighthouse-*` files.
2. Initialize Git directly on `main` (or rename branch to `main`):

   ```bash
   git init -b main
   git branch -M main
   ```

3. Run the audit script and production build before the initial commit:

   ```bash
   node <path-to-design-to-code>/scripts/audit-template.mjs .
   <pm> build
   ```

4. Stage and commit cleanly on `main`:

   ```bash
   git add -A
   git commit -m "feat: initialize <project-slug> template from design"
   ```

5. Create the GitHub repository and push `main`:
   - Check auth first: `gh auth status`
   - If authenticated:

     ```bash
     gh repo create <project-slug> --public --source=. --remote=origin --push
     ```

     *(Use `--private` if the designer requested a private repo in Phase 1.)*
   - If `gh` is not installed or not authenticated:
     - Ask via `ask_question` in plain words (*"Would you like to sign in to GitHub now so I can upload your site, or keep it on your computer for now?"*), and if they want to sign in, guide them through the browser login cleanly without raw CLI jargon.
6. **Ongoing Update Rule:** All future updates happen directly on `main`:

   ```bash
   git checkout main
   git pull --rebase origin main
   # edit, build, verify
   git add -A && git commit -m "<type>: <summary>" && git push origin main
   ```

---

## 2. Live Deployment (Based on User Preference)

Configure **only** the hosting target selected in Phase 1 (or ask if undecided — **Cloudflare Workers Static Assets** and **Vercel** give the fastest zero-config previews; **GitHub Pages** works natively from the GitHub repo).

### Option A: GitHub Pages

#### For Astro

1. Set `site.base_url` (`https://<username>.github.io`) and `site.base_path` (`/<repo-name>` or `/` for user/custom domain) in `src/config/config.json`. Ensure `astro.config.mjs` reads `site` and `base` from `config.json`.
2. Add `.github/workflows/deploy-to-github-pages.yml`:
   - Trigger on `push: branches: [main]` and `workflow_dispatch`.
   - Permissions: `contents: read`, `pages: write`, `id-token: write`.
   - Setup `pnpm` + Node 20+, `actions/configure-pages@v5`, `<pm> install --frozen-lockfile`, `<pm> run build`, `actions/upload-pages-artifact@v3` (`path: ./dist`), `actions/deploy-pages@v4`.
3. Commit and push to `main`.
4. Enable GitHub Pages (GitHub Actions source):
   - Either run `gh api -X POST repos/<owner>/<repo>/pages -f build_type=workflow` or guide the user to **Repo Settings → Pages → Source: GitHub Actions**.
5. Wait for the workflow run (`gh run watch`) and verify the live `https://<owner>.github.io/<repo>/` URL.

#### For Next.js (Static Export on GitHub Pages)

1. In `next.config.*`, set `output: "export"`, `images: { unoptimized: true }`, and `basePath: "/<repo-name>"` (if hosted at a subpath).
2. Add `.github/workflows/deploy-to-github-pages.yml` building `<pm> run build` and uploading `./out` to `actions/upload-pages-artifact@v3`.
3. Push to `main`, enable Pages (`build_type=workflow`), and verify the live URL.

---

### Option B: Vercel

1. Ensure `package.json` has clean `build` script (`<pm> build`) and optionally add `vercel.json` (for Astro static asset caching):

   ```json
   {
     "$schema": "https://openapi.vercel.sh/vercel.json",
     "framework": "astro",
     "installCommand": "pnpm install",
     "buildCommand": "pnpm build",
     "outputDirectory": "dist",
     "headers": [
       {
         "source": "/_astro/(.*)",
         "headers": [{ "key": "Cache-Control", "value": "public, max-age=31536000, immutable" }]
       }
     ]
   }
   ```

   *(Adjust `framework` and `outputDirectory` if deploying Next.js.)*
2. Check if Vercel CLI is available and authenticated (`npx vercel whoami`).
3. If authenticated, link and deploy production directly from `main`:

   ```bash
   npx vercel --yes --prod
   ```

   *(Or connect the GitHub repo in the Vercel dashboard so every push to `main` auto-deploys.)*
4. Copy the production `.vercel.app` URL (or custom domain) into `src/config/config.json` → `site.base_url`, rebuild if needed, commit, and push `main`.

---

### Option C: Cloudflare (Workers Static Assets or Pages)

#### Workers Static Assets (Recommended default)

1. Add `wrangler.jsonc` at the repo root (and optional `public/_headers` for immutable asset caching):

   ```jsonc
   {
     "name": "<project-slug>",
     "compatibility_date": "2026-03-02",
     "assets": {
       "directory": "./dist",
       "not_found_handling": "404-page"
     }
   }
   ```

   *(For Next.js static export, point `"directory"` to `"./out"`; for SSR Next.js on Cloudflare, use `@opennextjs/cloudflare`.)*
2. Add scripts to `package.json`:

   ```json
   "deploy:cf-workers": "<pm> run build && wrangler deploy",
   "preview:cf-workers": "<pm> run build && wrangler dev"
   ```

3. Check auth (`npx wrangler whoami`). If authenticated, run `<pm> run deploy:cf-workers`; otherwise guide the user to run `npx wrangler login` (or connect GitHub repo in Cloudflare Dashboard → Workers & Pages → Production branch `main`).
4. Update `src/config/config.json` → `site.base_url` with the deployed `.workers.dev` / `.pages.dev` URL, commit, and push `main`.

---

## 3. Post-Deploy Verification

Before presenting the final live URL to the designer:

1. Open the live deployed URL in Playwright / Chrome DevTools / default browser.
2. Confirm HTTP 200, stylesheets, fonts, and `/images/*` load cleanly (especially important on GitHub Pages subpaths!).
3. Test navigation between Home, a collection item (e.g., Blog post), and a regular page.
4. Optionally run a quick Lighthouse/PageSpeed check against the live URL and report the actual live URL and scores to the designer.
