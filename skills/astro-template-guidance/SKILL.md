---
name: astro-template-guidance
description: Use this skill when working with an Astro template (such as Astroplate or Themefisher Astro themes), single-language or multilingual — detecting the language mode, adding .astro or markdown pages, managing Astro Content Collections (src/content.config.ts), configuring site/menu/social/SEO JSON files, building or editing .astro and React island components, running dev/build scripts, generating or adding llms.txt and per-page .md files for AI agents, customizing Tailwind CSS v4 and theme.json tokens, or adding languages, translations, and [...lang] routing. Make sure to use this skill for ANY question or task about the structure, usage, or customization of an Astro template.
---

# Astro Template Guidance

Unified handbook for Astro-based Themefisher templates (Astro + Tailwind CSS v4 + React Islands). Uses progressive disclosure so you only load the reference needed for the task.

> **Detect the language mode first:** templates ship as **single-language** (`main` branch: `src/config/menu.json`, flat `src/pages/` and `src/content/<collection>/`) or **multilingual** (`multilingual` branch: `src/config/language.json`, `src/pages/[...lang]/`, `src/content/<collection>/<contentDir>/`). See `references/detect-mode.md`. In a multilingual repo, `references/i18n-guidance.md` overrides the single-language paths in the other references. Never convert between modes unless the user asks.

> **Verify before editing:** Templates vary across releases. Always inspect the target repo's actual files rather than assuming example paths or component names exist unchanged.
>
> **Package manager:** always use **pnpm** (`pnpm install`, `pnpm add`, `pnpm <script>`, `pnpm dlx` instead of `npx`). Never use npm/npx. If the repo has a non-pnpm lockfile, ask the user before switching. See `references/script-usage.md`.

## Routing Guide

Read the matching file in `references/` before acting:

| Request | Read |
| --- | --- |
| Detect single-language vs multilingual structure (do this first) | `references/detect-mode.md` |
| Add a page, route, or section | `references/adding-new-pages.md` |
| Use, edit, or create `.astro` / `.tsx` components | `references/component-usage.md` |
| Add or edit Markdown/MDX content and schemas | `references/content-management.md` |
| Configure site settings, menus, social links, or SEO | `references/page-configuration.md` |
| Understand folder layout, data flow, and generated files | `references/project-architecture.md` |
| Package manager (pnpm) and dev/build/generator scripts | `references/script-usage.md` |
| Customize Tailwind v4 styles, dark mode, or `theme.json` | `references/styling-and-theming.md` |
| Generate `llms.txt`, `llms-full.txt`, and a `.md` version of each page for AI agents | `references/llms-txt.md` |
| Anything in a multilingual repo; add a language, translations, or `[...lang]` routing; convert to multilingual | `references/i18n-guidance.md` |

## Steps

1. Detect the language mode (`references/detect-mode.md`). If multilingual, also read `references/i18n-guidance.md`.
2. Identify the task domain from the table above and read the corresponding reference file.
3. Inspect the relevant directories/configs in the target repository to confirm exact paths and schemas.
4. Follow the patterns and guardrails in that reference file. In a multilingual repo, apply every change to all enabled languages.
