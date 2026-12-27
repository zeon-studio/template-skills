---
name: tanstack-template-guidance
description: Use this skill when working with a TanStack Start or TanStack Router template — adding file-based routes (src/routes/, routeTree.gen.ts), writing route loaders and server functions (createServerFn), managing markdown content via content-collections or custom loaders, configuring site/menu/social/SEO JSON files, building SSR-safe React components, running dev/build/start scripts, adding llms.txt and per-page .md files for AI agents, or customizing Tailwind CSS v4 and theme.json tokens. Make sure to use this skill for ANY question or task about the structure, usage, or customization of a TanStack Start template.
---

# TanStack Start Template Guidance

Unified handbook for TanStack Start Themefisher templates (TanStack Router + SSR/streaming + Tailwind CSS v4). Uses progressive disclosure so you only load the reference needed for the task.

> **Verify before editing:** Templates vary across releases (Vite vs Rsbuild, `content-collections` vs custom loaders). Always inspect the target repo's actual files rather than assuming example paths exist unchanged.
>
> **Package manager:** `<pm>` stands for the project's package manager (`pnpm` by default in Themefisher templates). Detect it from `package.json`'s `packageManager` field or lockfile (`pnpm-lock.yaml`, `package-lock.json`, `yarn.lock`, `bun.lock`/`bun.lockb`) before running commands. See `references/script-usage.md`.

## Routing Guide

Read the matching file in `references/` before acting:

| Request | Read |
| --- | --- |
| Add a file-based route, dynamic param, or layout (`src/routes/`) | `references/adding-new-pages.md` |
| Load data with route `loader`s or `createServerFn` | `references/data-loading.md` |
| Use, edit, or create SSR-safe React components | `references/component-usage.md` |
| Manage markdown content (`content-collections` or custom loader) | `references/content-management.md` |
| Configure site settings, menus, social links, or route `head` SEO | `references/page-configuration.md` |
| Understand folder layout, request flow, and generated files | `references/project-architecture.md` |
| Detect package manager and run dev/build/server scripts | `references/script-usage.md` |
| Customize Tailwind v4 styles, SSR dark mode, or `theme.json` | `references/styling-and-theming.md` |
| Add `llms.txt`, `llms-full.txt`, and a `.md` version of each page for AI agents | `references/llms-txt.md` |

## Steps

1. Identify the task domain from the table above and read the corresponding reference file.
2. Inspect the relevant directories/configs in the target repository to confirm exact paths and conventions.
3. Follow the patterns and guardrails in that reference file.
