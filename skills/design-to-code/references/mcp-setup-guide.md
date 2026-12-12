# MCP Preflight & Global Setup Guide

Before extracting a Figma design or running live browser/PageSpeed checks, verify which MCP servers are active in your current session.

## 1. Required & Recommended MCPs

| Capability | Recommended MCP Server | Purpose | When Required |
| --- | --- | --- | --- |
| **Figma Design** | `figma` (`https://mcp.figma.com/mcp`) or `figma-desktop` (`http://127.0.0.1:3845/mcp`) | Read frames, layout specs, screenshots, typography, colors, and SVG/image assets | Whenever the design source is a Figma URL/file |
| **Browser & QA** | `playwright` (`@playwright/mcp@latest`) or `chrome-devtools` (`chrome-devtools-mcp@latest`) | Inspect live design references, test 4 responsive viewports, run Lighthouse audits | Whenever inspecting a URL, testing live UI, or running PageSpeed audits (unless built-in browser tool is already present) |
| **Astro Docs** | `astro-docs` (`https://mcp.docs.astro.build/mcp`) | Secondary API lookup for the latest Astro (Fonts API, Content Layer, config) — follow `astro-template-guidance` first | Recommended for Astro (auto-added to `.mcp.json`) |
| **Next.js DevTools** | `next-devtools` (`pnpm dlx next-devtools-mcp@latest`) | Secondary runtime/error & App Router API inspection — follow `nextjs-template-guidance` first | Recommended for Next.js (auto-added to `.mcp.json`) |

## 2. Preflight Check Workflow (Keep It Simple for Designers)

Run this check silently **after** Phase 1 so you already know the designer's chosen website style (`astro` or `nextjs`) and design source:

1. Quietly inspect static MCP configs (server names only, never prints secrets):

   ```bash
   node <path-to-design-to-code>/scripts/check-mcp.mjs . --framework <astro|nextjs>
   ```

2. Compare with the tools already active in your current chat session:
   - **Browser preview / testing:** Check if `chrome-devtools`, `playwright`, or the built-in browser tool is active in your session. If yes, report it as **`✅ Ready`** — never tell the designer it's missing just because it's loaded by a plugin.
   - **Framework helpers (`Astro docs` / `next-devtools`):** Do **not** ask a non-technical designer to configure these manually — `setup-project-skills.mjs` adds them cleanly into `.mcp.json` during Phase 4.
   - **Figma connection:** Only needed if the designer wants to paste a **Figma link** directly (optional when they already uploaded PNGs/screenshots).
3. **Use simple interactive questions (`ask_question`) instead of dev jargon or raw JSON dumps:**
   - Give a 2–3 line plain-English check, then ask via `ask_question` (`Start building from my uploaded design now` vs `Help me connect Figma first`).
   - **Only when the designer picks connecting Figma (or when no browser preview tool exists anywhere in the session)** should you show the **single shortest step-by-step instruction block** for their current app only (for example, show *only* the Figma snippet in 3 plain steps — never dump unused `astro-docs` / `next-devtools` blocks on a designer).
   - **Never silently edit global home-folder config files without explicit user approval.**

## 3. Global MCP Configuration by AI Client

> Never commit API keys or personal tokens into a project repository. Global MCP configs live outside the repo in the user's home directory.

### Antigravity (`~/.gemini/config/mcp_config.json`)

Add missing servers under `"mcpServers"` in `~/.gemini/config/mcp_config.json`:

```json
{
  "mcpServers": {
    "figma": {
      "url": "https://mcp.figma.com/mcp"
    },
    "playwright": {
      "command": "pnpm",
      "args": ["dlx", "@playwright/mcp@latest"]
    },
    "chrome-devtools": {
      "command": "pnpm",
      "args": ["dlx", "chrome-devtools-mcp@latest"]
    },
    "astro-docs": {
      "url": "https://mcp.docs.astro.build/mcp"
    },
    "next-devtools": {
      "command": "pnpm",
      "args": ["dlx", "next-devtools-mcp@latest"]
    }
  }
}
```

> **Figma Desktop alternative:** If the user prefers the local Figma desktop app server (requires Figma Desktop open with Dev Mode MCP server enabled), use `"url": "http://127.0.0.1:3845/mcp"`.
> **Chrome DevTools existing browser:** If attaching to a running Chrome debug port, pass `--browser-url=http://127.0.0.1:9222` in `args`.

### Claude Code (`~/.claude.json` via CLI — User/Global Scope)

Run in terminal with `-s user` so the servers are available globally across all projects:

```bash
claude mcp add --transport http -s user figma https://mcp.figma.com/mcp
claude mcp add -s user playwright -- pnpm dlx @playwright/mcp@latest
claude mcp add -s user chrome-devtools -- pnpm dlx chrome-devtools-mcp@latest
claude mcp add --transport http -s user astro-docs https://mcp.docs.astro.build/mcp
claude mcp add -s user next-devtools -- pnpm dlx next-devtools-mcp@latest
```

For remote Figma OAuth in Claude Code, run `/mcp` inside Claude Code and click **Authenticate** next to `figma`.

### Cursor (`~/.cursor/mcp.json`)

Add to `~/.cursor/mcp.json`:

```json
{
  "mcpServers": {
    "figma": {
      "url": "https://mcp.figma.com/mcp"
    },
    "playwright": {
      "command": "pnpm",
      "args": ["dlx", "@playwright/mcp@latest"]
    },
    "astro-docs": {
      "url": "https://mcp.docs.astro.build/mcp"
    },
    "next-devtools": {
      "command": "pnpm",
      "args": ["dlx", "next-devtools-mcp@latest"]
    }
  }
}
```

### VS Code / GitHub Copilot (User `mcp.json`)

Open Command Palette → **MCP: Open User Configuration**, and add under `"servers"`:

```json
{
  "servers": {
    "figma": {
      "type": "http",
      "url": "https://mcp.figma.com/mcp"
    },
    "playwright": {
      "type": "stdio",
      "command": "pnpm",
      "args": ["dlx", "@playwright/mcp@latest"]
    },
    "astro-docs": {
      "type": "http",
      "url": "https://mcp.docs.astro.build/mcp"
    },
    "next-devtools": {
      "type": "stdio",
      "command": "pnpm",
      "args": ["dlx", "next-devtools-mcp@latest"]
    }
  }
}
```

## 4. Verifying Connection After Setup

Once the user reloads their client:

1. Confirm the Figma MCP responds (e.g., fetch the target Figma file/node URL from the user's prompt).
2. Confirm Browser / Playwright / Chrome DevTools responds before starting live QA.
3. Project-level `.mcp.json` (auto-created by `setup-project-skills.mjs` based on the chosen stack) keeps framework MCP docs/devtools committed with the template while personal tools (Figma, Playwright) stay global. Always treat `.agents/skills/<framework>-template-guidance/SKILL.md` as **top priority above `.mcp.json` docs/devtools** (use MCPs strictly for API lookup/debugging, never to replace `src/content/` or `theme.json` architecture):
   - **Astro:** `{ "mcpServers": { "Astro docs": { "type": "http", "url": "https://mcp.docs.astro.build/mcp" } } }`
   - **Next.js:** `{ "mcpServers": { "next-devtools": { "command": "pnpm", "args": ["dlx", "next-devtools-mcp@latest"] } } }`
