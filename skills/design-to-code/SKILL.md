---
name: design-to-code
description: Convert a designer's Figma file, mockup, or reference design into a production-ready, Sitepins-CMS-ready Astro or Next.js template. Use whenever a user or designer wants to turn a Figma design, UI mockup, screenshot, or website design into an Astro or Next.js template, build a responsive template from design, optimize for Lighthouse/PageSpeed 100, set up Sitepins CMS, create AGENTS.md plus a project skill/slash command, or deploy a designed template to GitHub Pages, Vercel, or Cloudflare. Trigger on /design-to-code or any design-to-Astro/Next.js template request.
---

# Design to Code (`/design-to-code`)

End-to-end runbook for designers converting a visual design (usually Figma, or a live reference/mockup) into a clean, fast, CMS-ready **Astro** or **Next.js** template.

> **Slash Command:** Install once (`npx skills add zeon-studio/template-skills --skill design-to-code`) and invoke anytime by typing **`/design-to-code`** in your AI assistant.

## Non-Negotiable Rules

1. **Content-folder only (`src/content/`):** Every piece of editable text, section data, page copy, blog post, author, FAQ, testimonial, and feature list MUST live in `src/content/` as YAML frontmatter + Markdown/MDX. Never hardcode copy in `.astro`/`.tsx` components or `src/data/*.ts`.
2. **Minimal color & font variables (`src/config/theme.json`):** Never bloat CSS or `theme.json` with dozens of variables. Keep colors to the lean semantic palette (`primary`, `body`, `border`, `light`, `dark` + `text`, `text_dark`, `text_light`, plus optional `darkmode` mirror) and at most **2 font families** (`primary`, optional `secondary`) with a modular `base` + `scale` type system.
3. **Never hand-write or guess package versions:** Never invent `"dependencies"`, `"devDependencies"`, or `"packageManager"` versions in `package.json` from memory. Always scaffold via the official CLI (`pnpm create astro@latest` / `pnpm create next-app@latest`) or install via `<pm> add <pkg>` / `<pm> add -D <pkg>` so live registry latest compatible versions are resolved, and verify with `<pm> outdated` or `pnpm dlx npm-check-updates`.
4. **Prioritize our template guide on top of generic docs/MCPs:** Always follow `.agents/skills/astro-template-guidance` or `.agents/skills/nextjs-template-guidance` (and [boilerplate-blueprint.md](./references/boilerplate-blueprint.md)) **first** as the primary architecture authority. Use framework MCPs (`Astro docs`, `next-devtools`) only for secondary API lookup or runtime debugging — never let them override `src/content/`, `src/config/theme.json`, or template structure.
5. **Verify against the real repo & design:** Inspect the Figma frame / design in browser before coding, and verify generated files with the built-in audit script (`scripts/audit-template.mjs`) and live browser checks.
6. **Work on `main` branch:** Initialize Git on `main` and commit/push all template updates directly to `main`.

## Workflow Overview

Follow these 9 phases in order. Load each reference file only when you reach its phase.

| Phase | Goal | Reference |
| --- | --- | --- |
| 1. Intake | Ask initial project questions | Below (Phase 1) |
| 2. MCP Preflight | Verify Figma, Browser, and Framework MCPs; guide global setup if missing | [mcp-setup-guide.md](./references/mcp-setup-guide.md) |
| 3. Design Inspection | Extract layout, sections, minimal colors/fonts, and assets via MCP/Browser | [design-tokens-and-content.md](./references/design-tokens-and-content.md) |
| 4. Scaffold & Convert | Follow the standard template structure, `src/content/`, minimal `theme.json` | [boilerplate-blueprint.md](./references/boilerplate-blueprint.md) & [design-tokens-and-content.md](./references/design-tokens-and-content.md) |
| 5. Responsive & Browser QA | Verify Phone, Tablet, Small Laptop, XL Desktop in Playwright/Browser | [responsive-and-pagespeed.md](./references/responsive-and-pagespeed.md) |
| 6. PageSpeed 100 Audit | Run Lighthouse & optimize Performance, A11y, Best Practices, SEO to ~100 | [responsive-and-pagespeed.md](./references/responsive-and-pagespeed.md) |
| 7. Sitepins CMS Setup | Configure `.sitepins/config.json`, collection schemas, and snippets | [project-docs-and-cms.md](./references/project-docs-and-cms.md) |
| 8. `AGENTS.md`, Skill & Slash Cmd | Create template `SKILL.md` (memorable `/<slug>`), link in `AGENTS.md`, explain to designer | [project-docs-and-cms.md](./references/project-docs-and-cms.md) |
| 9. Git, GitHub & Live Deploy | Setup `main` branch, push to GitHub, deploy to GH Pages / Vercel / Cloudflare | [git-and-deployment.md](./references/git-and-deployment.md) |

---

## Phase 1: Initial Project Intake

Before inspecting files or writing code, ask the designer for any missing details in one concise prompt (use sensible defaults if they want quick recommendations):

1. **Project Name & Slug:** Display name (e.g. `Lumina Studio`) and kebab-case slug (e.g. `lumina-studio`).
2. **Framework Preference:** **Astro** (recommended for marketing, portfolio, SaaS landing, agency, and content templates — zero JS by default, easiest 100 PageSpeed) or **Next.js** (App Router — best when the template needs rich React interactivity or dynamic routes).
3. **Starting Base:** Clean new template scaffold following the [boilerplate blueprint](./references/boilerplate-blueprint.md), or adapt an existing project in the workspace (`pnpm` by default).
4. **Design Source:** Figma URL (with node/frame link), live reference URL, or local screenshots/exported assets. *(Even if the user shares a screenshot/image first, also ask if they have a **Figma link** so Figma MCP can extract exact typography, spacing, and SVG/image assets.)*
5. **Theme & Features:** Dark mode needed? (yes/no) · Blog/docs/portfolio collections needed? · Multi-language (i18n)? (single-language English by default).
6. **Hosting & GitHub Preference:** **GitHub Pages**, **Vercel**, or **Cloudflare** (Workers Static Assets / Pages), plus GitHub repo visibility (`public` or `private`).

## Phase 2: Check & Connect Necessary MCPs (Mandatory Gate)

**NEVER skip this phase silently — even when the user provides a screenshot (`design.png`) instead of a Figma URL.** Run the preflight script and compare against the tools actually loaded in your active session:

1. Run:

   ```bash
   node <path-to-this-skill>/scripts/check-mcp.mjs . --framework <astro|nextjs>
   ```

   Also inspect your active session MCP tools, because newly added servers require an IDE reload or OAuth sign-in before tools appear.

2. Check these capabilities for the chosen stack:
   - **Figma MCP** (`figma` / `figma-desktop`): **Required** when a Figma URL/file is provided, and **recommended for every design-to-code task** if the designer has a Figma source.
   - **Browser / QA MCP** (`chrome-devtools` or `playwright`, or built-in browser tool): **Required** for inspecting live URLs, 4-viewport visual QA, and Lighthouse/PageSpeed 100 audits.
   - **Astro Docs MCP** (`astro-docs`): Secondary API/reference lookup for **Astro** (`mcp.docs.astro.build`); always follow `astro-template-guidance` first.
   - **Next.js DevTools MCP** (`next-devtools`): Secondary runtime/API lookup for **Next.js** (`npx -y next-devtools-mcp@latest`); always follow `nextjs-template-guidance` first.

3. **Report MCP status cleanly to the user AND ask before proceeding if anything relevant is missing or unauthenticated:**
   - Show which MCPs are connected vs missing (e.g., `chrome-devtools: connected`, `figma: missing`, `astro-docs: missing`).
   - **If any relevant MCP is missing**, provide the exact global setup snippet from [mcp-setup-guide.md](./references/mcp-setup-guide.md) (Antigravity `~/.gemini/config/mcp_config.json`, Claude Code `-s user`, Cursor, or VS Code) and **explicitly ask the user**:
     1. Connect the missing MCP(s) globally, complete any OAuth login, reload, and tell you to continue, **OR**
     2. Explicitly confirm proceeding without them (using uploaded image/local assets and built-in skills).
   - Never silently edit global home-directory config files without the user's permission.

## Phase 3: Inspect Design File

Using Figma MCP (preferred for Figma URLs) or Playwright / Chrome DevTools / default browser (for prototypes, reference sites, or local previews):

1. Capture screenshots of all frames/pages (desktop + mobile frames if present).
2. Extract the **lean visual system**: map colors strictly to the minimal semantic palette and fonts to at most 2 families (`primary`, optional `secondary`) — see [design-tokens-and-content.md](./references/design-tokens-and-content.md).
3. Map every page and section into `src/content/` files (distinguishing **singletons** like `homepage/-index.md` from **collections** like `blog/`, `projects/`, `pages/`) and export raster/SVG assets to `public/images/`.

## Phase 4: Convert Design to Astro / Next.js Code

1. Read [boilerplate-blueprint.md](./references/boilerplate-blueprint.md) and **enforce its exact template structure and live package installation workflow** even when starting in an empty workspace — never invent ad-hoc folder layouts, config filenames, token names, or hardcoded `package.json` version ranges.
2. **Scaffold & install latest packages cleanly (Section 5 of `boilerplate-blueprint.md`):**
   - Check the active package manager version first (`pnpm --version`, or `npm --version`), and write the real detected `"packageManager"` value (or omit it rather than guessing an old version).
   - When starting from scratch, scaffold with the official CLI (`pnpm create astro@latest` or `pnpm create next-app@latest` with `--yes` / non-interactive flags) OR run `pnpm init` followed by `pnpm add <runtime-pkgs>` and `pnpm add -D <dev-pkgs>` **without pinned historical versions** so npm resolves current latest releases (e.g., Astro 7+, Tailwind CSS v4+, Next.js 15/16+).
   - Include standard `"check"` / `"typecheck"`, `"lint"`, and `"format"` scripts alongside `"dev"`, `"build"`, and `"preview"`, and verify after installation with `pnpm outdated` or `pnpm dlx npm-check-updates`.
3. **Automatically install required project skills AND framework `.mcp.json`:**
   Right after scaffolding the workspace, run the setup script once to install the matching framework guidance skill (`astro-template-guidance` for Astro, `nextjs-template-guidance` for Next.js), `sitepins-cms-setup`, and pinned `skill-creator` into `.agents/skills/` **and configure `.mcp.json`** with `"Astro docs"` (for Astro) or `"next-devtools"` (for Next.js):

   ```bash
   node <path-to-this-skill>/scripts/setup-project-skills.mjs . --framework <astro|nextjs>
   ```

   *(Pass `--gitignore` if you want `.agents/skills/*` ignored instead of committed; `--framework` is also auto-detected when `astro.config.*` / `next.config.*` or `package.json` already exists.)*
   Immediately read `.agents/skills/<framework>-template-guidance/SKILL.md` **first** — our template guide ALWAYS overrides generic `Astro docs` / `next-devtools` MCP patterns on file layout, content, and styling.
4. Follow [design-tokens-and-content.md](./references/design-tokens-and-content.md) to set up:
   - `src/config/theme.json` + `scripts/themeGenerator.{js,mjs}` -> `src/styles/generated-theme.css` (Tailwind CSS v4 `@theme`).
   - `src/config/config.json`, `menu.json`, `social.json` (plus `tsconfig.json` `@/*` / `@/components/*` / `@/partials/*` / `@/shortcodes/*` / `@/helpers/*` aliases).
   - `src/content/` + `src/content.config.ts` (Astro Zod) or `src/lib/contentParser.ts` (Next.js `gray-matter`).
   - `src/layouts/` (`Base.astro` / `layout.tsx`, `partials/`, `components/`, `shortcodes/`, `helpers/`), `src/lib/`, `src/pages/` or `src/app/`.
5. Build every component with Tailwind v4 utilities referencing theme tokens (`bg-primary`, `text-text-dark`, `border-border`) — never raw hex codes or bloated per-component CSS variables.

## Phase 5: Responsive Check & Live Browser Testing

Implement and test all 4 required viewport tiers in Playwright / Chrome DevTools / default browser using [responsive-and-pagespeed.md](./references/responsive-and-pagespeed.md):

- **Phone:** `375×812`
- **Tablet:** `768×1024`
- **Small Laptop:** `1280×800` (and `1024×768`)
- **Very Large Desktop:** `1920×1080` (with centered bounded container e.g. `max-w-[1320px]`)

Verify zero horizontal overflow, loaded images, clean typography scaling, mobile drawer/menu behavior, theme switcher, and zero console/network errors.

## Phase 6: Google PageSpeed / Lighthouse (~100 Score)

Run a production build (`<pm> build`) and audit **Performance, Accessibility, Best Practices, and SEO** on both Mobile and Desktop using Lighthouse CLI or Chrome DevTools MCP (`lighthouse_audit`). Fix any deduction (LCP image priority, font preload, image dimensions, contrast, heading order, aria labels, metadata/sitemap) until all 4 categories reach **95–100** (aim for **100**). See [responsive-and-pagespeed.md](./references/responsive-and-pagespeed.md).

## Phase 7: Sitepins CMS Configuration

Follow the installed `.agents/skills/sitepins-cms-setup/SKILL.md` (already installed in Phase 4; run `node <path-to-this-skill>/scripts/setup-project-skills.mjs .` if missing) and [project-docs-and-cms.md](./references/project-docs-and-cms.md) to verify readiness and generate `.sitepins/config.json`, `public/.well-known/sitepins.json`, collection-only `.sitepins/schema/*.json`, and optional `.sitepins/snippet/*.json`.

## Phase 8: `skill-creator`, `AGENTS.md`, Template Skill & Slash Command

1. **Verify required base skills in `.agents/skills/` (`skill-creator` pinned at `e599fbcef8b361848e833ec5e3f5de10f450dac7`, `<framework>-template-guidance`, and `sitepins-cms-setup`):**

   If not already installed in Phase 4, run:

   ```bash
   node <path-to-this-skill>/scripts/setup-project-skills.mjs . --framework <astro|nextjs>
   ```

   *(Use `--gitignore` if you want installed skills added to `.gitignore`, or leave them committed so collaborators can reuse them.)*
2. Read `.agents/skills/skill-creator/SKILL.md` and use it to author the project-specific skill in `.agents/skills/<project-slug>-guide/SKILL.md` (with `references/` if complex), then validate it:

   ```bash
   uv run --with pyyaml python3 .agents/skills/skill-creator/scripts/quick_validate.py .agents/skills/<project-slug>-guide
   ```

   Typing **`/<project-slug>-guide`** works as a memorable slash command for maintaining this template.
3. Create `AGENTS.md` at the repo root linking to that skill, the framework guidance skill, MCP docs, `src/content/` + minimal-token rules, and the `main`-branch Git rule.
4. Run the built-in template audit script to verify content, minimal theme tokens, `AGENTS.md`, skills, and `.sitepins/` integrity:

   ```bash
   node <path-to-this-skill>/scripts/audit-template.mjs .
   ```

5. Explicitly tell the designer both memorable slash commands (`/<project-slug>-guide` for editing this template, and `/design-to-code` for future design-to-code conversions). See [project-docs-and-cms.md](./references/project-docs-and-cms.md).

## Phase 9: Git, GitHub & Live Deployment

1. Initialize Git on `main` (`git init -b main`), create GitHub repository (`gh repo create`), commit, and push `origin main`. Enforce working directly on `main` for all updates.
2. Configure and deploy to the user's chosen host (**GitHub Pages**, **Vercel**, or **Cloudflare**), update `src/config/config.json` `site.base_url` to the real live URL, push to `main`, and verify the live URL in the browser. See [git-and-deployment.md](./references/git-and-deployment.md).

## Final Handover Checklist (Report to Designer)

Only report completion after verifying:

- [ ] Live deployed URL returns 200 and renders cleanly in browser across all 4 viewports.
- [ ] GitHub repo created and pushed on `main` branch.
- [ ] Lighthouse scores (Performance / Accessibility / Best Practices / SEO) reported with actual observed numbers.
- [ ] `audit-template.mjs` passes with 0 errors (all content in `src/content/`, minimal `theme.json` tokens, valid `.sitepins/`).
- [ ] `.agents/skills/skill-creator`, `.agents/skills/<framework>-template-guidance`, and `.agents/skills/sitepins-cms-setup` are installed, `.mcp.json` configures the matching framework MCP (`Astro docs` or `next-devtools`), and `.agents/skills/<project-slug>-guide/SKILL.md` passes `quick_validate.py`.
- [ ] `AGENTS.md` exists and links to `.agents/skills/<project-slug>-guide/SKILL.md`.
- [ ] Designer has been clearly told their memorable slash commands (`/<project-slug>-guide` and `/design-to-code`).
