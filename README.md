# Themefisher and Gethugothemes Template Skills for AI Agents

[![skills.sh](https://skills.sh/b/zeon-studio/template-skills)](https://skills.sh/zeon-studio/template-skills)

A collection of AI Agent Skills designed to help you easily customize and modify **Themefisher** and **Gethugothemes** templates using modern AI coding assistants.

These skills provide coding agents (like Cursor, Cline, Windsurf, Claude Code, Copilot, etc.) with the exact context and conventions they need to seamlessly work with Themefisher and Gethugothemes templates without hallucinating.

## Available Skills

We offer framework-specific skills so your AI agent gets exactly the context it needs without getting confused.

### `nextjs-template-guidance`

The unified handbook for **Next.js** templates. It first detects, or asks, whether the project is a **website** ([Nextplate](https://github.com/zeon-studio/nextplate) and Themefisher themes) or a **web app** ([Authplate](https://github.com/zeon-studio/authplate): Better Auth, Prisma, dashboard, shadcn/ui) and uses the matching references. For websites it also detects single-language (`main`) vs multilingual (`next-intl`, `src/app/[locale]/`) projects.

### `astro-template-guidance`

The unified handbook for **Astro** based Themefisher templates. Detects single-language (`main`) vs multilingual (`src/pages/[...lang]/`) projects and follows the matching structure.

### `hugo-template-guidance`

The unified handbook for **Hugo** based Gethugothemes templates.

### `tanstack-template-guidance`

The unified handbook for **TanStack Start** based Themefisher templates. Covers file-based routing, route loaders and server functions, and the fact that TanStack Start has no built-in content layer.

### `sitepins-cms-setup`

Configures a repository for the **Sitepins** git-based headless CMS. It inspects the project and generates the committed `.sitepins/` folder — `config.json` (folder mapping, commit mode, sidebar arrangement), content `schema/*.json` templates, and reusable `snippet/*.json` blocks — so the project is CMS-ready without clicking through the Sitepins web UI.

### `design-to-code`

Master workflow for **designers** converting Figma designs, mockups, or reference sites into production-ready **Astro** or **Next.js** templates. For Next.js it asks whether you are building a website or a web app, and starts from Nextplate or Authplate. Covers initial intake, global MCP setup & verification, content-folder-first architecture (`src/content/`), minimal `theme.json` tokens, 4-tier responsive browser QA, Lighthouse/PageSpeed 100 optimization, Sitepins CMS configuration, `AGENTS.md` + template-specific skill & slash command generation, and Git (`main` branch) + live deployment (GitHub Pages, Vercel, or Cloudflare).

---

The guidance skills provide the agent with a deep understanding of the template's:

- **Routing:** Adding new pages, routes, or sections.
- **Components:** Using, modifying, or understanding built-in UI components.
- **Content Management:** Adding, editing, or updating markdown/MDX content (e.g., blog posts).
- **Configuration:** Updating site settings, navigation, social links, or SEO configurations.
- **Architecture:** Understanding the high-level codebase structure and data flow.
- **Scripts:** Running custom project scripts (dev, build, generators).
- **Styling:** Customizing Tailwind CSS, dark mode, and the overarching theme engine.
- **AI-readable files:** Generating `llms.txt`, `llms-full.txt`, and a `.md` version of each page.
- **Accounts and data (Next.js web apps):** Sign-in, route protection, database, and Server Actions.

## Installation

Install the appropriate skill directly to your preferred AI agent using the open agent skills ecosystem ([skills.sh](https://skills.sh)).

**For a Next.js Template (Website or Web App):**

```bash
npx skills add zeon-studio/template-skills --skill nextjs-template-guidance
```

**For an Astro Template:**

```bash
npx skills add zeon-studio/template-skills --skill astro-template-guidance
```

**For a Hugo Template:**

```bash
npx skills add zeon-studio/template-skills --skill hugo-template-guidance
```

**For a TanStack Start Template:**

```bash
npx skills add zeon-studio/template-skills --skill tanstack-template-guidance
```

**To set up Sitepins CMS on a repo:**

```bash
npx skills add zeon-studio/template-skills --skill sitepins-cms-setup
```

**For Designers Converting a Design (Figma/Mockup) to an Astro or Next.js Template:**

```bash
npx skills add zeon-studio/template-skills --skill design-to-code
```

Once installed, type `/design-to-code` in your AI coding assistant to start the guided workflow.

> **Note:** The CLI will automatically detect your installed agents (e.g., Cursor, Claude Code, Cline, etc.) and prompt you to install the skill to the agents of your choice.

## Usage

Once installed, simply start a conversation with your AI agent about your Themefisher or Gethugothemes project. The agent will automatically recognize when to use the guidance skill to fetch the right documentation.

You can try prompts like:

- _"I want to add a new blog post. How do I do that in this template?"_
- _"Can you help me configure the top navigation menu?"_
- _"Explain how to customize the primary theme colors."_
- _"Create a new about page based on the template's conventions."_
- _"Add llms.txt and a Markdown version of every page."_
- _"Add a Reports page to the dashboard that only signed-in users can see."_

## How It Works

1. **Skill Discovery:** Your agent detects the installed guidance skill.
2. **Context Retrieval:** The agent uses the skill to find the specific reference documentation for your task (e.g., `content-management.md` for adding blog posts).
3. **Execution:** The agent accurately performs the task using the retrieved template conventions.
