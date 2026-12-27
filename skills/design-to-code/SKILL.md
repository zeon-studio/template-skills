---
name: design-to-code
description: Convert a designer's Figma file, mockup, or reference design into a production-ready, Sitepins-CMS-ready Astro or Next.js website, or a Next.js web app with user accounts. Use whenever a user or designer wants to turn a Figma design, UI mockup, screenshot, or website design into an Astro or Next.js template or web app (dashboard, SaaS, login), build a responsive template from design, optimize for Lighthouse/PageSpeed 100, set up Sitepins CMS, create AGENTS.md plus a project skill/slash command, or deploy a designed template to GitHub Pages, Vercel, or Cloudflare. Trigger on /design-to-code or any design-to-Astro/Next.js template request.
---

# Design to Code (`/design-to-code`)

End-to-end runbook for designers converting a visual design (usually Figma, or a live reference/mockup) into a clean, fast, CMS-ready **Astro** or **Next.js** template.

| Designer's choice | Built from | Framework skill |
| --- | --- | --- |
| Astro website | Blueprint in this skill | `astro-template-guidance`, files in `references/` |
| Next.js **website** | [Nextplate](https://github.com/zeon-studio/nextplate) | `nextjs-template-guidance`, files in `references/website/` |
| Next.js **web app** (accounts, dashboard) | [Authplate](https://github.com/zeon-studio/authplate) | `nextjs-template-guidance`, files in `references/webapp/` |

Below, "the framework skill" means the skill in the last column. When one of its files is named without a folder (such as `i18n-guidance.md`), look in the folder that column gives; `detect-mode.md` is always in `references/`. "The web app references" means `nextjs-template-guidance/references/webapp/`.

> **Slash Command:** Install once (`pnpm dlx skills add zeon-studio/template-skills --skill design-to-code`) and invoke anytime by typing **`/design-to-code`** in your AI assistant.

## Designer-First Communication Rule (Important!)

The person using `/design-to-code` is a **designer**, not a developer.

- **Speak plain, everyday language:** Never show raw file paths, JSON config blocks, terminal commands, or dev jargon (such as `App Router`, `zero JS`, `kebab-case slug`, `static MCP configs`, `.mcp.json`, `YAML frontmatter`, `OAuth`, or `git push`) in questions or status updates unless the designer explicitly asks to connect something or wants technical details.
- **Keep everything interactive & step-by-step:** Use interactive multiple-choice buttons (`ask_question` / `AskUserQuestion`, each with an `Other` free-type option) and clear, warm wording. Handle folders, packages, skills, `.mcp.json`, SEO, and CMS setup silently in the background.

## Non-Negotiable Technical Rules (Internal)

1. **Content-folder only (`src/content/`):** Every piece of editable text, section data, page copy, blog post, author, FAQ, testimonial, and feature list MUST live in `src/content/` as YAML frontmatter + Markdown/MDX. Never hardcode copy in `.astro`/`.tsx` components or `src/data/*.ts`. In a web app this covers the public pages; button and field labels of app screens stay in the components, and user data lives in the database.
2. **Minimal color & font variables (`src/config/theme.json`):** Never bloat CSS or `theme.json` with dozens of variables. Keep colors to the lean semantic palette (`primary`, `body`, `border`, `light`, `dark` + `text`, `text_dark`, `text_light`, plus optional `darkmode` mirror) and at most **2 font families** (`primary`, optional `secondary`) with a modular `base` + `scale` type system. **Web apps (Authplate) have no `theme.json`:** set the same lean palette in `src/styles/theme.css` and the fonts in `src/app/layout.tsx`, as the web app references describe (`styling-and-theming.md`).
3. **Never hand-write or guess package versions:** Never invent `"dependencies"`, `"devDependencies"`, or `"packageManager"` versions in `package.json` from memory. Always scaffold via the official CLI (`pnpm create astro@latest`), start from the Nextplate or Authplate repository, or install via `pnpm add <pkg>` / `pnpm add -D <pkg>` so live registry latest compatible versions are resolved, and verify with `pnpm outdated` or `pnpm dlx npm-check-updates`.
4. **The framework guidance skill owns the template rules — don't restate them here:** `design-to-code` owns the *workflow* (intake, design inspection, QA, PageSpeed, CMS, docs, deploy). The installed `.agents/skills/astro-template-guidance` or `.agents/skills/nextjs-template-guidance` owns the *template rules*: website vs web app (Next.js), single-language vs multilingual structure (`references/detect-mode.md`, `i18n-guidance.md`), folder layout, content paths, menus, routing, components, scripts, and styling. Read and follow it **first**; this skill's references only add what a from-scratch build needs on top (starter files, theme pipeline, packages). If anything here disagrees with the framework skill, the framework skill wins. Use framework MCPs (`Astro docs`, `next-devtools`) only for secondary API lookup or runtime debugging.
5. **pnpm only:** Use `pnpm` for every install, script, and one-off CLI (`pnpm add`, `pnpm <script>`, `pnpm dlx <tool>`). Never use `npm`, `npx`, `yarn`, or `bun`.
6. **Verify against the real repo & design:** Inspect the Figma frame / design in browser before coding, and verify generated files with the built-in audit script (`scripts/audit-template.mjs`) and live browser checks.
7. **Work on `main` branch:** Initialize Git on `main` and commit/push all template updates directly to `main`.

## Workflow Overview

Follow these 9 phases in order. Load each reference file only when you reach its phase.

| Phase | Goal | Reference |
| --- | --- | --- |
| 1. Intake | Ask initial project questions | Below (Phase 1) |
| 2. MCP Preflight | Verify Figma, Browser, and Framework MCPs; refresh installed template skills; guide global setup if missing | [mcp-setup-guide.md](./references/mcp-setup-guide.md) |
| 3. Design Inspection | Extract layout, sections, minimal colors/fonts, and assets via MCP/Browser | [design-tokens-and-content.md](./references/design-tokens-and-content.md) |
| 4. Scaffold & Convert | Install/update skills, then build the framework skill's single-language or multilingual structure, `src/content/`, minimal `theme.json` | [boilerplate-blueprint.md](./references/boilerplate-blueprint.md) & [design-tokens-and-content.md](./references/design-tokens-and-content.md) |
| 5. Responsive & Browser QA | Verify Phone, Tablet, Small Laptop, XL Desktop in Playwright/Browser | [responsive-and-pagespeed.md](./references/responsive-and-pagespeed.md) |
| 6. PageSpeed 100 Audit | Run Lighthouse & optimize Performance, A11y, Best Practices, SEO to ~100 | [responsive-and-pagespeed.md](./references/responsive-and-pagespeed.md) |
| 7. Sitepins CMS Setup | Configure `.sitepins/config.json`, collection schemas, and snippets | [project-docs-and-cms.md](./references/project-docs-and-cms.md) |
| 8. `AGENTS.md`, Skill & Slash Cmd | Create template `SKILL.md` (memorable `/<slug>`), link in `AGENTS.md`, explain to designer | [project-docs-and-cms.md](./references/project-docs-and-cms.md) |
| 9. Git, GitHub & Live Deploy | Setup `main` branch, push to GitHub, deploy to GH Pages / Vercel / Cloudflare | [git-and-deployment.md](./references/git-and-deployment.md) |

---

## Phase 1: Initial Project Intake (Simple Interactive Questions)

Always **use your interactive multiple-choice question tool** (`ask_question` / `AskUserQuestion` — so the designer can just click an answer or type custom notes in `Other`) instead of dumping plain-text checklists or technical forms. Fall back to short numbered choices only if the app has no interactive question widget.

If a brand name or pages are already visible in their screenshot/message (e.g. `Promodise`), briefly confirm what you see in 1 warm sentence above the questions instead of making them re-type it. Ask only what's still undecided in simple terms:

1. **Website Style / Platform:**
   - `Marketing, agency, portfolio, or blog site (Recommended — Astro, fastest loading & top Google PageSpeed)`
   - `Site or app with more interactive features (Next.js)`

   **If they choose Next.js, ask this right after, before anything else** (skip it only if they already told you which one it is):

   *"What are you building?"*
   - `A website — people visit to read, browse, and get in touch`
   - `A web app — people sign up, log in, and use their own account or dashboard`

   A website starts from **Nextplate**, a web app from **Authplate**. Don't show these names to the designer. If the design contradicts the answer (for example login and dashboard screens in a "website"), say what you see and ask again.
2. **Design Source** *(skip if they already pasted a Figma link)*:
   - `Use the design image / screenshot I shared (Recommended)`
   - `I have a Figma link (paste link in Other)`
   - `Follow a live website link (paste URL in Other)`
3. **Pages & Color Modes:**
   - `Light mode + all pages shown in the design (Recommended)`
   - `Light & dark mode toggle + all pages shown in the design`
   - `Light mode + single landing page only`
   - `Light & dark mode toggle + single landing page only`
4. **Languages:**
   - `One language (Recommended)`
   - `Multiple languages — visitors can switch language (list the languages in Other)`
5. **Publishing Preference:**
   - `Preview on my computer first (Recommended)`
   - `Publish live on Vercel (with GitHub)`
   - `Publish live on Cloudflare (with GitHub)`
   - `Publish live on GitHub Pages (with GitHub)`

**For a web app, also adjust the questions:**

- **First page:** ask what visitors see before they log in: `A public welcome page (Recommended)` or `The login page`.
- **Languages:** the web app starter has one language. If they need more, explain that this is extra work and ask whether to start with one.
- **Publishing:** offer only `Preview on my computer first (Recommended)` and `Publish live on Vercel (with GitHub)`. A web app needs a server and a database, so GitHub Pages can't run it.
- **Accounts they will need:** tell them early, in plain words, that a web app needs a place to store users (a free online database works), an email account that sends login codes, and optionally Google or GitHub sign-in. They create these and enter the keys themselves; never ask them to paste passwords or keys into the chat.

## Phase 2: Quick Connection Check (Friendly & Automatic)

**NEVER dump raw terminal logs, JSON snippets, or developer MCP lists upfront.** Right after Phase 1:

1. Quietly run the check script **for the chosen platform**:

   ```bash
   node <path-to-this-skill>/scripts/check-mcp.mjs . --framework <astro|nextjs>
   ```

   Also check which tools are already active in your current chat session (if `chrome-devtools`, `playwright`, or the built-in browser tool is active, live browser preview is already **`Ready`** — never tell the user it is missing). Do **not** ask the designer to set up `Astro docs` or `next-devtools` manually — Phase 4 configures project docs/devtools automatically.

2. Share a **short 2–3 line plain-English check** covering only what matters to the designer, followed by **one interactive `ask_question`**:
   - **If they chose uploaded screenshot / live site:**
     Show a short summary like:
     - Design inspection: ✅ Ready *(from your uploaded image)*
     - Live browser & mobile check: ✅ Ready *(or note if missing)*
     - Optional Figma link: Not connected *(only needed if you want to paste a Figma URL later)*
     Ask via `ask_question`:
     - `Start building from my design now (Recommended)`
     - `Pause and help me connect Figma first so I can paste a Figma link`
   - **If they gave a Figma URL and Figma is not connected yet:**
     Explain simply in 1 sentence: *"To read your Figma frames, fonts, colors, and icons directly, we just need a quick 1-time Figma connection."*
     Ask via `ask_question`:
     - `Show me easy step-by-step instructions to connect Figma (Recommended)`
     - `I'll export PNG / SVG images from Figma instead`

3. **Refresh template skills already in the workspace:** if the workspace already has a project (`astro.config.*` / `next.config.*` / `package.json`) or one of the framework skills in `.agents/skills/`, quietly run the setup script now (see Phase 4 step 3). It compares every installed skill with the latest version and replaces outdated copies, so all later phases follow current rules. In an empty workspace this happens in Phase 4, right after scaffolding.

4. **Only if they ask to connect Figma (or if no browser preview tool is available):** give the shortest 3-step guide for their current app only from [mcp-setup-guide.md](./references/mcp-setup-guide.md) in plain everyday words (no multi-IDE config walls, never edit their home-folder settings without permission).

## Phase 3: Inspect Design File

Using Figma MCP (preferred for Figma URLs) or Playwright / Chrome DevTools / default browser (for prototypes, reference sites, or local previews):

1. Capture screenshots of all frames/pages (desktop + mobile frames if present).
2. Extract the **lean visual system**: map colors strictly to the minimal semantic palette and fonts to at most 2 families (`primary`, optional `secondary`) — see [design-tokens-and-content.md](./references/design-tokens-and-content.md).
3. Map every page and section into `src/content/` files (distinguishing **singletons** like the homepage from **collections** like `blog/`, `projects/`, `pages/`) and export raster/SVG assets to `public/images/`. Exact paths and index filenames come from the framework skill for the chosen language mode.
4. **Multiple languages chosen:** plan one copy of every content file, menu, and UI string per language. If the designer didn't provide translations, copy the main language's text as a placeholder and tell them which languages still need translating.

## Phase 4: Convert Design to Astro / Next.js Code

1. Read [boilerplate-blueprint.md](./references/boilerplate-blueprint.md) and **enforce its exact template structure and live package installation workflow** even when starting in an empty workspace — never invent ad-hoc folder layouts, config filenames, token names, or hardcoded `package.json` version ranges.
2. **Scaffold & install latest packages cleanly (Section 5 of `boilerplate-blueprint.md`):**
   - Check the active package manager version first (`pnpm --version`), and write the real detected `"packageManager"` value (or omit it rather than guessing an old version).
   - **Next.js website or web app:** start from the Nextplate or Authplate repository, as described in Section 5. Don't rebuild these templates by hand with `create-next-app`. Then replace the sample content, pages, and branding with the design.
   - **Astro from scratch:** scaffold with the official CLI (`pnpm create astro@latest` with `--yes` / non-interactive flags) OR run `pnpm init` followed by `pnpm add <runtime-pkgs>` and `pnpm add -D <dev-pkgs>` **without pinned historical versions** so the registry resolves the current latest releases (latest Astro, Tailwind CSS v4+). A new site always starts on the **latest Astro release** — never pin or assume an older major.
   - Include standard `"check"` / `"typecheck"`, `"lint"`, and `"format"` scripts alongside `"dev"`, `"build"`, and `"preview"`, and verify after installation with `pnpm outdated` or `pnpm dlx npm-check-updates`.
3. **Automatically install (or update) required project skills AND framework `.mcp.json`:**
   Right after scaffolding the workspace, run the setup script once to install the matching framework guidance skill (`astro-template-guidance` for Astro, `nextjs-template-guidance` for Next.js websites and web apps), `sitepins-cms-setup`, and pinned `skill-creator` into `.agents/skills/` **and configure `.mcp.json`** with `"Astro docs"` (for Astro) or `"next-devtools"` (for Next.js websites and web apps):

   ```bash
   node <path-to-this-skill>/scripts/setup-project-skills.mjs . --framework <astro|nextjs>
   ```

   *(Skills that are already installed are compared with the latest version and replaced when outdated; pass `--no-update` to keep them as they are. Pass `--gitignore` if you want `.agents/skills/*` ignored instead of committed; `--framework` is also auto-detected when `astro.config.*` / `next.config.*` or `package.json` already exists.)*
   Immediately read the framework skill's `SKILL.md` **first** — our template guide ALWAYS overrides generic `Astro docs` / `next-devtools` MCP patterns on file layout, content, and styling.
4. **Pick the language structure from the Phase 1 answer, using the framework skill (don't improvise one):**
   - **One language:** build the single-language (`main` branch) structure. Do not add any i18n files, `[...lang]` / `[locale]` routes, or language folders.
   - **Multiple languages:** read the framework skill's `references/detect-mode.md` and `i18n-guidance.md`, and build exactly that multilingual structure (language config, per-language menus and UI strings, localized routes and content folders, language switcher). Starting from the template's `multilingual` branch is the safest base when one exists (Nextplate and Astroplate have one, Authplate doesn't).
5. Follow [design-tokens-and-content.md](./references/design-tokens-and-content.md) to set up the parts below. **For a web app, follow the web app references instead**: `theme.css` for colors, `src/app/layout.tsx` for fonts, `social.ts`, `components/ui/` for buttons and inputs, and `adding-new-pages.md` for public, dashboard, and protected screens (including "Make the homepage public").
   - `src/config/theme.json` + `scripts/themeGenerator.{js,mjs}` -> `src/styles/generated-theme.css` (Tailwind CSS v4 `@theme`).
   - `src/config/config.json`, the menu file(s) for the chosen language mode, `social.json` (plus `tsconfig.json` `@/*` / `@/components/*` / `@/partials/*` / `@/shortcodes/*` / `@/helpers/*` aliases).
   - `src/content/` + `src/content.config.ts` (Astro Zod) or `src/lib/contentParser.ts` (Next.js `gray-matter`).
   - `src/layouts/` (`Base.astro` / `layout.tsx`, `partials/`, `components/`, `shortcodes/`, `helpers/`), `src/lib/`, `src/pages/` or `src/app/`.
6. Build every component with Tailwind v4 utilities referencing theme tokens (`bg-primary`, `text-text-dark`, `border-border`) — never raw hex codes or bloated per-component CSS variables. Token class names differ in a web app (`bg-background`, `text-foreground`); see the web app references (`styling-and-theming.md`).
7. **Files for AI search (`llms.txt` and a text version of each page):** make sure the build generates them, and that thank-you, pagination, and private pages are excluded. Follow the framework skill's `llms-txt.md`.

## Phase 5: Responsive Check & Live Browser Testing

Implement and test all 4 required viewport tiers in Playwright / Chrome DevTools / default browser using [responsive-and-pagespeed.md](./references/responsive-and-pagespeed.md):

- **Phone:** `375×812`
- **Tablet:** `768×1024`
- **Small Laptop:** `1280×800` (and `1024×768`)
- **Very Large Desktop:** `1920×1080` (with centered bounded container e.g. `max-w-[1320px]`)

Verify zero horizontal overflow, loaded images, clean typography scaling, mobile drawer/menu behavior, theme switcher, and zero console/network errors. For multilingual sites, also switch to every language (and check right-to-left layout if any language uses it).

**Web apps:** also check the login, sign-up, and forgot-password screens, every dashboard screen with and without data, and that a signed-out visitor who opens a dashboard address lands on the login page. The preview needs the database and email settings from Phase 1. If they aren't ready, check the public pages and say which screens are still unchecked.

## Phase 6: Google PageSpeed / Lighthouse (~100 Score)

Run a production build (`pnpm build`) and audit **Performance, Accessibility, Best Practices, and SEO** on both Mobile and Desktop using Lighthouse CLI or Chrome DevTools MCP (`lighthouse_audit`). Fix any deduction (LCP image priority, font preload, image dimensions, contrast, heading order, aria labels, metadata/sitemap) until all 4 categories reach **95–100** (aim for **100**). In a web app, apply this to the public pages; for screens behind the login, check accessibility and speed but ignore SEO. See [responsive-and-pagespeed.md](./references/responsive-and-pagespeed.md).

## Phase 7: Sitepins CMS Configuration

Follow the installed `.agents/skills/sitepins-cms-setup/SKILL.md` (already installed in Phase 4; run `node <path-to-this-skill>/scripts/setup-project-skills.mjs .` if missing) and [project-docs-and-cms.md](./references/project-docs-and-cms.md) to verify readiness and generate `.sitepins/config.json`, `public/.well-known/sitepins.json`, collection-only `.sitepins/schema/*.json`, and optional `.sitepins/snippet/*.json`. In multilingual projects, schema files are nested to mirror the language folders; the framework skill's `i18n-guidance.md` gives the exact path.

## Phase 8: `skill-creator`, `AGENTS.md`, Template Skill & Slash Command

1. **Verify required base skills in `.agents/skills/` (`skill-creator` pinned at `e599fbcef8b361848e833ec5e3f5de10f450dac7`, the framework skill, and `sitepins-cms-setup`):**

   If not already installed (or refreshed) in Phase 4, run:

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
2. Configure and deploy to the user's chosen host (**GitHub Pages**, **Vercel**, or **Cloudflare**; for a web app see "Web Apps" in the guide), update `src/config/config.json` `site.base_url` to the real live URL, push to `main`, and verify the live URL in the browser. See [git-and-deployment.md](./references/git-and-deployment.md).

## Final Handover Checklist (Plain-English Summary for the Designer)

Keep the final reply warm, scannable, and free of dev jargon, covering only what was actually verified:

- [ ] Live preview / deployed URL verified on **Phone, Tablet, Small Laptop, and Large Desktop** (or local preview URL if they chose computer-first).
- [ ] Google PageSpeed / Lighthouse scores reported clearly across all 4 categories (Performance / Accessibility / Best Practices / SEO).
- [ ] Editable content (`src/content/`), clean theme colors & fonts, Sitepins CMS config, project guide skill, `AGENTS.md`, and `.mcp.json` all pass `audit-template.mjs` & `quick_validate.py`.
- [ ] Explain in plain words how to **edit page copy/images visually in Sitepins**, how to ask AI to update their site anytime with **`/<project-slug>-guide`**, and how **`/design-to-code`** starts future designs.
