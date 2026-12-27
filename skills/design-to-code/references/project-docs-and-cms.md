# Sitepins CMS, `AGENTS.md`, Template Skill & Slash Command Setup

Every generated template must ship ready for non-technical editors (via **Sitepins CMS**) AND future AI-assisted edits (via **`AGENTS.md` + a project-specific `SKILL.md` slash command**).

---

## 1. Sitepins CMS Configuration (`.sitepins/`)

Sitepins is a git-based headless CMS that reads content straight from `src/content/` and config from `src/config/`.

> Use the installed `.agents/skills/sitepins-cms-setup/SKILL.md` (installed automatically via `setup-project-skills.mjs`; fallback `pnpm dlx skills add zeon-studio/template-skills --skill sitepins-cms-setup`).

### Required Files

1. **`.sitepins/config.json`** (repo-root-relative paths, **NO leading slashes**):

```json
{
  "content": "src/content",
  "media": "public/images",
  "public": "public",
  "configs": ["src/config"],
  "customCommit": false,
  "arrangement": []
}
```

> **Verified against `sp-core`:** Current Sitepins reads and writes **`customCommit`** (camelCase) directly — never use the legacy `"custom-commit"` key. If the Astro template uses `image()` Zod schemas with `src/assets/images/` instead of `public/images/`, set `"media": "src/assets/images"`. Also note: a non-empty `arrangement` replaces the auto-listed sidebar folders, so keep `"arrangement": []` unless intentionally organizing every visible folder.

1. **`public/.well-known/sitepins.json`** (Sitepins CMS readiness manifest):

```json
{
  "cms": "Sitepins",
  "generator": "Sitepins CMS",
  "version": "1.0.0"
}
```

1. **`.sitepins/schema/<collection>.json`** — **ONLY for growing collections** (`blog`, `authors`, `pages`, `projects`, `services`, etc.).
   - **DO NOT** create schemas for singletons (`homepage/-index.md`, `about/-index.md`, `contact/-index.md`) or fixed layout sections (`sections/`).
   - Schema filename MUST equal `<content folder> - <config.content>` (e.g., `src/content/blog` → `.sitepins/schema/blog.json`).
   - Every schema's `file` must point to a real existing `.md`/`.mdx` file in that folder, with matching `fileType` (`md` | `mdx`) and `fmType` (`yaml` | `toml`).
   - **Exact Sitepins runtime field types only (`sp-core`):**
     `string`, `number`, `boolean`, `Date`, `media`, `gallery`, `Array` (with `subType`: `"string"`, `"number"`, `"boolean"`, or `"object"` + `fields`), `object` (with `fields`), `color`.
     *(Never use `textarea`, `text`, `datetime`, `select`, or `list` — long-form text is `string`. Hex `#RGB`/`#RRGGBB` values on `string` fields also open a color picker, `draft` booleans map to the publish toggle, and `referenceField: "___slug___"` selects slugs for folder dropdowns.)*

   Example `.sitepins/schema/blog.json`:

```json
{
  "file": "src/content/blog/post-1.md",
  "name": "blog",
  "fileType": "md",
  "fmType": "yaml",
  "template": [
    { "name": "title", "label": "Title", "type": "string", "value": "", "isRequired": true },
    { "name": "meta_title", "label": "Meta Title", "type": "string", "value": "" },
    { "name": "description", "label": "Description", "type": "string", "value": "" },
    { "name": "date", "label": "Date", "type": "Date", "value": "", "alwaysUseCurrentDate": false },
    { "name": "image", "label": "Image", "type": "media", "value": "" },
    { "name": "categories", "label": "Categories", "type": "Array", "subType": "string", "value": [] },
    { "name": "author", "label": "Author", "type": "string", "value": "Admin" },
    { "name": "tags", "label": "Tags", "type": "Array", "subType": "string", "value": [] },
    { "name": "draft", "label": "Draft", "type": "boolean", "value": false }
  ]
}
```

1. **`.sitepins/snippet/<name>.json`** (optional) — Add snippets for any custom MDX shortcodes in `src/layouts/shortcodes/` (e.g., `button.json`, `notice.json`, `accordion.json`, `video.json`):

```json
{
  "label": "Button",
  "schema": [
    { "name": "label", "label": "Label", "type": "string", "value": "Learn More" },
    { "name": "link", "label": "Link", "type": "string", "value": "/" }
  ],
  "code": "<Button label=\"\" link=\"\" />\n"
}
```

---

## 2. Set Up Project Skills, `.mcp.json` & Author the Template-Specific Skill

Install the framework guidance skill (`astro-template-guidance` for Astro or `nextjs-template-guidance` for Next.js websites and web apps), configure `.mcp.json` (`"Astro docs"` for Astro or `"next-devtools"` for Next.js), and install `sitepins-cms-setup` plus Anthropics' `skill-creator` (pinned to commit `e599fbcef8b361848e833ec5e3f5de10f450dac7` from `anthropics/claude-plugins-official`) automatically:

```bash
node <path-to-design-to-code>/scripts/setup-project-skills.mjs . --framework <astro|nextjs>
```

- **Git tracking choice:** Pass `--gitignore` if you want `.agents/skills/skill-creator`, `.agents/skills/<framework>-template-guidance`, and `.agents/skills/sitepins-cms-setup` ignored in `.gitignore`, or omit `--gitignore` to commit them alongside `.agents/skills/<project-slug>-guide`. (Pass `--only skill-creator` if you ever need to install only `skill-creator` without touching `.mcp.json`.)
- **Author using `skill-creator`:** Read `.agents/skills/skill-creator/SKILL.md` first, then create the dedicated template skill at:

```text
.agents/skills/<project-slug>-guide/
├── SKILL.md
└── references/        # optional if the template has many collections/components
```

### Naming the Slash Command (Make It Memorable!)

In Antigravity, Claude Code, Codex, and Cursor (`skills.sh` standard), any skill in `.agents/skills/<skill-name>/SKILL.md` is automatically exposed as a **`/<skill-name>`** slash command.

- Choose a short, memorable kebab-case name tied to the template, e.g. **`<project-slug>-guide`** (such as `lumina-guide` or `acme-template`).
- Avoid long generic names like `custom-nextjs-website-architecture-instructions-v1`.
- Write `SKILL.md` with clear YAML frontmatter (`name` + trigger-rich `description` under 1024 chars, no `<` or `>`) and document:
  1. Stack & commands (`pnpm dev`, `pnpm build`, `pnpm check`, deploy command) and the language mode (single-language, or multilingual with its language list).
  - **Don't copy framework rules into it.** For structure, content paths, routing, menus, and i18n, link to `.agents/skills/<framework>-template-guidance/` (and its `references/detect-mode.md` and `i18n-guidance.md`, which is in `references/` for Astro and `references/website/` for Next.js) instead of restating them; document only what is specific to this template.
  1. Exact `src/content/` collections, singletons, and frontmatter fields (derived from actual repo files).
  2. Exact `src/config/theme.json` tokens (`src/styles/theme.css` in a web app) (reminder: never add extra color/font variables or hardcode hex values).
  3. Exact `src/layouts/` components, partials, and shortcodes.
  4. Responsive breakpoints (`375`, `768`, `1280`, `1920`), PageSpeed rules, `.sitepins/` sync rules, and **`main`-branch Git workflow**.
- Validate the new skill with `skill-creator`'s validator:

```bash
uv run --with pyyaml python3 .agents/skills/skill-creator/scripts/quick_validate.py .agents/skills/<project-slug>-guide
```

*(If `uv` is unavailable, run `python3 .agents/skills/skill-creator/scripts/quick_validate.py .agents/skills/<project-slug>-guide` with `pyyaml` installed.)*

> **Optional compatibility note:** If the designer specifically uses an older tool that reads `.claude/commands/<name>.md`, you may also note it, though modern Claude Code, Antigravity, and Cursor all treat `.agents/skills/<name>/SKILL.md` as first-class `/<name>` slash commands.

---

## 3. Create `AGENTS.md` (and Link the Template Skill)

Create `AGENTS.md` at the root of the generated template repository (and optionally `CLAUDE.md` containing `@AGENTS.md` or a one-line pointer if the team uses Claude Code):

```markdown
<!-- BEGIN:template-agent-rules -->

# Project Rules & Architecture

- **Content First:** All editable text, pages, sections, and media metadata MUST live in `src/content/` (never hardcode copy in components or `src/data/`).
- **Language Mode:** This project is <single-language | multilingual: en, fr, ...>. Follow `.agents/skills/<framework>-template-guidance/references/detect-mode.md` (and, when multilingual, <Astro: `references/i18n-guidance.md` | Next.js: `references/website/i18n-guidance.md`>); never switch modes unless asked.
- **Package Manager:** pnpm only (`pnpm install`, `pnpm <script>`, `pnpm dlx`); never npm/npx.
- **Minimal Theme Tokens:** Edit colors and fonts ONLY in `src/config/theme.json` (max 2 fonts, lean semantic palette). Never edit `src/styles/generated-theme.css` manually.
- **Template Skill Priority (Slash Command):** Follow [`.agents/skills/<project-slug>-guide/SKILL.md`](./.agents/skills/<project-slug>-guide/SKILL.md) (`/<project-slug>-guide`) and `.agents/skills/<framework>-template-guidance/SKILL.md` **FIRST** — ALWAYS prioritize our template guides on top of generic framework docs or MCPs.
- **Framework MCP Lookup:** Use the framework MCP in `.mcp.json` (`Astro docs` for Astro, `next-devtools` for Next.js) only for secondary API lookup or runtime debugging; never let it override `src/content/`, `src/config/theme.json`, or template architecture.
- **CMS Sync:** Follow `.agents/skills/sitepins-cms-setup/SKILL.md` whenever adding a new collection or frontmatter field in `src/content/`, and update `.sitepins/schema/` to match.
- **Git Branch Rule:** Always work directly on the `main` branch (`git pull --rebase origin main`, test/build cleanly, commit and push to `main`).

<!-- END:template-agent-rules -->
```

If the project came from Nextplate or Authplate, it already has an `AGENTS.md`: keep the blocks that Next.js manages (`BEGIN:nextjs-…`), and replace the rest.

**For a web app, change these rules in the block:**

- **Add "Project Type":** this is a web app; follow `.agents/skills/nextjs-template-guidance/references/webapp/`, not `references/website/`.
- **Content First:** covers the public pages; app data lives in the database.
- **Language Mode:** remove it; Authplate has one language.
- **Minimal Theme Tokens:** colors in `src/styles/theme.css`, fonts in `src/app/layout.tsx`.
- **Add "Private by default":** every dashboard screen and Server Action checks the session with `getServerAuth()`, and every new private route is added to `llms.exclude` in `src/config/config.json`.
- **Add "Database":** change `src/prisma/contract.prisma`, then run `pnpm db:plan` and `pnpm db:migrate`; never edit generated files.

---

## 4. Handover Message for the Designer (Plain English, Zero Jargon)

In your final handover reply to the designer, keep everything visual, clear, and friendly — **avoid dumping internal file structures or developer jargon**. Include:

1. **Your Site Summary:** Preview/live link, responsive check summary (Phone, Tablet, Small Laptop, Large Desktop), and actual Google PageSpeed scores.
2. **Visual Editing (Sitepins CMS):** Explain simply that every page's text, images, navigation links, and blog/portfolio posts can be edited visually without touching code once connected to Sitepins. In a web app this covers the public pages, not the data people see after logging in.
3. **Two Easy Shortcuts (`/slash-commands`) Anytime You Want AI Changes:**
   - **`/<project-slug>-guide`** — *"Ask me to add a new section/page, swap your brand colors or fonts, publish a new post, or deploy an update while keeping your layout and PageSpeed score safe."*
   - **`/design-to-code`** — *"Start a brand-new website or convert another Figma design anytime."*
