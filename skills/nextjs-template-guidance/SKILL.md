---
name: nextjs-template-guidance
description: Use this skill when working with a Next.js template, either a website (Nextplate and Themefisher Next.js themes, single-language or multilingual) or a web app with user accounts (Authplate, with Better Auth, Prisma, PostgreSQL, and shadcn/ui). Detects or asks which one it is, then covers adding pages, routes, and dashboard screens, managing Markdown/MDX content, site/menu/social/SEO config, React components, scripts, llms.txt and per-page .md files for AI agents, Tailwind CSS v4 theming, locales and next-intl, sign-in, OAuth, OTP, sessions, route protection, database schema and migrations, and Server Actions. Make sure to use this skill for ANY question or task about the structure, usage, or customization of a Next.js template.
---

# Next.js Template Guidance

Unified handbook for Next.js App Router templates. Uses progressive disclosure so you only load the reference needed for the task.

> **Detect the project type first: website or web app.** They use different theming, components, and config rules.
>
> - **Web app** ([Authplate](https://github.com/zeon-studio/authplate)): `better-auth` in `package.json` and `src/lib/auth/auth.ts`. People sign up and log in.
> - **Website** ([Nextplate](https://github.com/zeon-studio/nextplate) and Themefisher themes): `src/config/theme.json` and no `better-auth`. People read and browse.
>
> **If there is no project yet, or the signals are missing or disagree, ask the user: "Is this a website or a web app with user accounts?"** Don't guess. See `references/detect-mode.md`.

> **Websites only: detect the language mode next.** They ship as **single-language** (`main` branch: `src/config/menu.json`, routes in `src/app/`, content in `src/content/<collection>/`) or **multilingual** (`multilingual` branch: `next-intl`, routes in `src/app/[locale]/`, content in `src/content/<locale>/<collection>/`). In a multilingual repo, `references/website/i18n-guidance.md` overrides the single-language paths in the other website references. Never convert between modes unless the user asks.

> **Verify before editing:** Templates vary across releases. Always inspect the target repo's actual files rather than assuming example paths or component names exist unchanged.
>
> **Next.js APIs:** these templates run a recent Next.js 16, which may differ from what you remember. Read the matching guide in `node_modules/next/dist/docs/` before you write Next.js code. If the folder is missing, use the official docs for the installed version.
>
> **Package manager:** always use **pnpm** (`pnpm install`, `pnpm add`, `pnpm <script>`, `pnpm dlx` instead of `npx`). Never use npm/npx. If the repo has a non-pnpm lockfile, ask the user before switching.

## Routing Guide

```
references/
├── detect-mode.md   # shared: read this first
├── website/         # Nextplate and Themefisher themes
└── webapp/          # Authplate
```

After `references/detect-mode.md`, stay in the folder of the detected project type. Many files have the same name in both folders, but the rules differ. Read the matching file before acting:

| Request | Website: `references/website/` | Web app: `references/webapp/` |
| --- | --- | --- |
| Add a page, route, or section | `adding-new-pages.md` | `adding-new-pages.md` (public, dashboard, and protected pages) |
| Use, edit, or create React components and partials | `component-usage.md` | `component-usage.md` (shadcn/ui, forms) |
| Add or edit Markdown/MDX content and frontmatter | `content-management.md` | `content-management.md` |
| Configure site settings, menus, social links, or SEO | `page-configuration.md` | `page-configuration.md` (also pricing and environment variables) |
| Understand folder layout, data flow, and generated files | `project-architecture.md` | `project-architecture.md` (also deployment) |
| Package manager and dev/build/generator scripts | `script-usage.md` | `script-usage.md` (also first-time setup and tests) |
| Colors, fonts, dark mode, Tailwind v4 | `styling-and-theming.md` (`theme.json`) | `styling-and-theming.md` (`theme.css`) |
| `llms.txt`, `llms-full.txt`, and a `.md` version of each page for AI agents | `llms-txt.md` | `llms-txt.md` |
| Multilingual repo, locales, translations, RTL, `[locale]` routing | `i18n-guidance.md` | Not included in the template |
| Sign-in, sign-up, OAuth, OTP, sessions, user fields, route protection | Not included in the template | `authentication.md` |
| Database schema, migrations, queries, Server Actions, billing data | Not included in the template | `database-and-actions.md` |

## Steps

1. Detect the project type, or ask (`references/detect-mode.md`).
2. **Website:** detect the language mode. If multilingual, also read `references/website/i18n-guidance.md`, and apply every change to all locales.
   **Web app:** decide who may see the result, everyone or signed-in users only. This decides the route group, the session check, and the `llms.exclude` entry.
3. Read the reference for the task from that project type's folder.
4. Inspect the relevant directories/configs in the target repository to confirm exact paths and conventions.
5. Follow the patterns and guardrails in that reference file. Never apply the rules of one project type to the other.
