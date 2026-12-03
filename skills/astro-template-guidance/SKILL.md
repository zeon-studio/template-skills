---
name: astro-template-guidance
description: Use this skill when working with an Astro template (such as Astroplate or Themefisher Astro themes) — adding .astro or markdown pages, managing Astro Content Collections (src/content.config.ts), configuring site/menu/social/SEO JSON files, building or editing .astro and React island components, running dev/build scripts, customizing Tailwind CSS v4 and theme.json tokens, or setting up multi-language (i18n) routing. Make sure to use this skill for ANY question or task about the structure, usage, or customization of an Astro template.
---

# Astro Template Guidance

Unified handbook for Astro-based Themefisher templates (Astro + Tailwind CSS v4 + React Islands). Uses progressive disclosure so you only load the reference needed for the task.

> **Verify before editing:** Templates vary across releases. Always inspect the target repo's actual files rather than assuming example paths or component names exist unchanged.
>
> **Package manager:** `<pm>` stands for the project's package manager (`pnpm` by default in Themefisher templates). Detect it from `package.json`'s `packageManager` field or lockfile (`pnpm-lock.yaml`, `package-lock.json`, `yarn.lock`, `bun.lock`/`bun.lockb`) before running commands. See `references/script-usage.md`.

## Routing Guide

Read the matching file in `references/` before acting:

| Request | Read |
| --- | --- |
| Add a page, route, or section | `references/adding-new-pages.md` |
| Use, edit, or create `.astro` / `.tsx` components | `references/component-usage.md` |
| Add or edit Markdown/MDX content and schemas | `references/content-management.md` |
| Configure site settings, menus, social links, or SEO | `references/page-configuration.md` |
| Understand folder layout, data flow, and generated files | `references/project-architecture.md` |
| Detect package manager and run dev/build/generator scripts | `references/script-usage.md` |
| Customize Tailwind v4 styles, dark mode, or `theme.json` | `references/styling-and-theming.md` |
| Configure or add multi-language (i18n) translations and routing | `references/i18n-guidance.md` |

## Steps

1. Identify the task domain from the table above and read the corresponding reference file.
2. Inspect the relevant directories/configs in the target repository to confirm exact paths and schemas.
3. Follow the patterns and guardrails in that reference file.
