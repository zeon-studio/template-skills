---
name: hugo-template-guidance
description: Use this skill whenever working with a Hugo template or Gethugothemes/Hugoplate theme — detecting theme-setup vs project-setup mode, running pre-flight checks (Hugo Extended version), adding pages or homepage sections, managing markdown content and frontmatter, configuring hugo.toml/params/menus, working with _partials/ and Hugo Modules (module.toml), setting up multilingual i18n, running scripts, generating llms.txt and per-page .md files for AI agents, or styling with Tailwind v4, Bootstrap 5, or theme.json. Make sure to use this skill for ANY question or task about a Hugo template or theme.
---

# Hugo Template Guidance

Handbook for Hugo Extended + Hugo Modules themes (styling is Tailwind v4, Bootstrap 5, or a hybrid — verify before assuming), assuming the standard **project-setup** layout (site at root, theme vendored in `themes/<theme>/`; see `references/detect-mode.md` to confirm). Progressive disclosure: **read the matching `references/` file before acting.**

> If `exampleSite/hugo.toml` exists, the repo is still in `theme-setup` — run `<pm> project-setup` first (see `references/detect-mode.md`) before using anything below.
>
> **Package manager:** `<pm>` stands for this project's package manager. Detect it from `package.json`'s `packageManager` field or lockfile (`pnpm-lock.yaml`, `package-lock.json`, `yarn.lock`, `bun.lock`/`bun.lockb`) before running any command — don't assume `pnpm`. See `references/script-usage.md`.

## Routing Guide

| Request | Read |
| --- | --- |
| Detect or convert setup mode (`theme-setup` vs `project-setup`) | `references/detect-mode.md` |
| Pre-flight checks (Node, Hugo Extended version, package manager) | `references/preflight-checks.md` |
| Architecture, folder layout, data flow | `references/project-architecture.md` |
| Add a page, route, or homepage section | `references/adding-new-pages.md` |
| Partials, components, shortcodes, Hugo Modules | `references/component-usage.md` |
| Add, remove, or enable a Hugo Module (`module.toml`) | `references/hugo-modules.md` |
| Generate `llms.txt`, `llms-full.txt`, and a `.md` version of each page for AI agents | `references/llms-txt.md` |
| Markdown content, frontmatter, taxonomies | `references/content-management.md` |
| Add/configure a language, multilingual i18n, translations | `references/i18n-guidance.md` |
| Site config, menus, social, feature toggles, SEO | `references/page-configuration.md` |
| Package manager detection, scripts, generators, module updates | `references/script-usage.md` |
| Styling/theming (Tailwind v4, Bootstrap 5, or hybrid — verify first), dark mode, design tokens | `references/styling-and-theming.md` |

## Steps

1. Identify the task domain and read the matching reference file.
2. Inspect the target repo's actual files (`hugo.toml`, `config/_default/`, `themes/<theme>/`) to confirm layout and styling stack.
3. Follow the recipe and guardrails in that reference file.
