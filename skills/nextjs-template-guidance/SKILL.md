---
name: nextjs-template-guidance
description: Use this skill when working with a Next.js template (such as Nextplate or Themefisher Next.js themes), single-language or multilingual — detecting the language mode, adding App Router routes (src/app/ or src/app/[locale]/) or markdown pages, managing Markdown/MDX content (src/content/), configuring site/menu/social/SEO JSON files, building or editing React components and partials, running dev/build/llms scripts, customizing Tailwind CSS v4 and theme.json tokens, or adding locales, translations, RTL, and next-intl routing. Make sure to use this skill for ANY question or task about the structure, usage, or customization of a Next.js template.
---

# Next.js Template Guidance

Unified handbook for Next.js App Router Themefisher templates (Next.js + Tailwind CSS v4 + Markdown/MDX). Uses progressive disclosure so you only load the reference needed for the task.

> **Detect the language mode first:** templates ship as **single-language** (`main` branch: `src/config/menu.json`, routes in `src/app/`, content in `src/content/<collection>/`) or **multilingual** (`multilingual` branch: `next-intl`, routes in `src/app/[locale]/`, content in `src/content/<locale>/<collection>/`). See `references/detect-mode.md`. In a multilingual repo, `references/i18n-guidance.md` overrides the single-language paths in the other references. Never convert between modes unless the user asks.

> **Verify before editing:** Templates vary across releases. Always inspect the target repo's actual files rather than assuming example paths or component names exist unchanged.
>
> **Package manager:** always use **pnpm** (`pnpm install`, `pnpm add`, `pnpm <script>`, `pnpm dlx` instead of `npx`). Never use npm/npx. If the repo has a non-pnpm lockfile, ask the user before switching. See `references/script-usage.md`.

## Routing Guide

Read the matching file in `references/` before acting:

| Request | Read |
| --- | --- |
| Detect single-language vs multilingual structure (do this first) | `references/detect-mode.md` |
| Add a page, App Router route, or section | `references/adding-new-pages.md` |
| Use, edit, or create React components and partials | `references/component-usage.md` |
| Add or edit Markdown/MDX content and frontmatter | `references/content-management.md` |
| Configure site settings, menus, social links, or SEO | `references/page-configuration.md` |
| Understand folder layout, data flow, and generated files | `references/project-architecture.md` |
| Package manager (pnpm) and dev/build/generator scripts | `references/script-usage.md` |
| Customize Tailwind v4 styles, dark mode, or `theme.json` | `references/styling-and-theming.md` |
| Anything in a multilingual repo; add a locale, translations, RTL, or `[locale]` routing; convert to multilingual | `references/i18n-guidance.md` |

## Steps

1. Detect the language mode (`references/detect-mode.md`). If multilingual, also read `references/i18n-guidance.md`.
2. Identify the task domain from the table above and read the corresponding reference file.
3. Inspect the relevant directories/configs in the target repository to confirm exact paths and conventions.
4. Follow the patterns and guardrails in that reference file. In a multilingual repo, apply every change to all locales.
