---
name: nextjs-template-guidance
description: Use this skill when working with a Next.js template (such as Nextplate or Themefisher Next.js themes) — adding App Router routes (src/app/) or markdown pages, managing Markdown/MDX content (src/content/), configuring site/menu/social/SEO JSON files, building or editing React components and partials, running dev/build/llms scripts, or customizing Tailwind CSS v4 and theme.json tokens. Make sure to use this skill for ANY question or task about the structure, usage, or customization of a Next.js template.
---

# Next.js Template Guidance

Unified handbook for Next.js App Router Themefisher templates (Next.js + Tailwind CSS v4 + Markdown/MDX). Uses progressive disclosure so you only load the reference needed for the task.

> **Verify before editing:** Templates vary across releases. Always inspect the target repo's actual files rather than assuming example paths or component names exist unchanged.
>
> **Package manager:** `<pm>` stands for the project's package manager (`pnpm` by default in Themefisher templates). Detect it from `package.json`'s `packageManager` field or lockfile (`pnpm-lock.yaml`, `package-lock.json`, `yarn.lock`, `bun.lock`/`bun.lockb`) before running commands. See `references/script-usage.md`.

## Routing Guide

Read the matching file in `references/` before acting:

| Request | Read |
| --- | --- |
| Add a page, App Router route, or section | `references/adding-new-pages.md` |
| Use, edit, or create React components and partials | `references/component-usage.md` |
| Add or edit Markdown/MDX content and frontmatter | `references/content-management.md` |
| Configure site settings, menus, social links, or SEO | `references/page-configuration.md` |
| Understand folder layout, data flow, and generated files | `references/project-architecture.md` |
| Detect package manager and run dev/build/generator scripts | `references/script-usage.md` |
| Customize Tailwind v4 styles, dark mode, or `theme.json` | `references/styling-and-theming.md` |

## Steps

1. Identify the task domain from the table above and read the corresponding reference file.
2. Inspect the relevant directories/configs in the target repository to confirm exact paths and conventions.
3. Follow the patterns and guardrails in that reference file.
