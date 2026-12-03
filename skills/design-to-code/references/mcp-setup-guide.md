# MCP Preflight & Global Setup Guide

Before extracting a Figma design or running live browser/PageSpeed checks, verify which MCP servers are active in your current session.

## 1. Required & Recommended MCPs

| Capability | Recommended MCP Server | Purpose | When Required |
| --- | --- | --- | --- |
| **Figma Design** | `figma` (`https://mcp.figma.com/mcp`) or `figma-desktop` (`http://127.0.0.1:3845/mcp`) | Read frames, layout specs, screenshots, typography, colors, and SVG/image assets | Whenever the design source is a Figma URL/file |
| **Browser & QA** | `playwright` (`@playwright/mcp@latest`) or `chrome-devtools` (`chrome-devtools-mcp@latest`) | Inspect live design references, test 4 responsive viewports, run Lighthouse audits | Whenever inspecting a URL, testing live UI, or running PageSpeed audits (unless built-in browser tool is already present) |
| **Astro Docs** | `astro-docs` (`https://mcp.docs.astro.build/mcp`) | Query live Astro 6/7 docs (`astro.config`, Fonts API, Content Collections) | Strongly recommended for Astro templates |
| **UI Primitives** | `shadcn-ui` (`npx -y shadcn@latest mcp`) | Inspect/add accessible components if using shadcn | Optional (Next.js / React islands) |

## 2. Preflight Check Workflow

1. Inspect your available tools in this conversation.
   - Do you have Figma tools (e.g., `get_design_context`, `get_screenshot`, `get_metadata`)?
   - Do you have browser/Playwright/Chrome DevTools tools (or a built-in browser subagent)?
   - If building Astro, do you have the Astro Docs MCP (`search_astro_docs` or similar)?
2. **If a required MCP is missing or returns an authentication error:**
   - **Do NOT guess design measurements from memory.**
   - Pause and present the exact global configuration snippet below for the user's AI client so they only have to configure it **once globally** across all projects.
   - Ask the user to add it, complete any OAuth sign-in (for Figma), restart/reload their IDE/CLI, and reply once connected.
   - **Fallback (only if the user cannot connect Figma MCP):** Ask them to export high-res frame PNGs (desktop + mobile) and SVG icons/logos into a local folder (e.g. `design-assets/`) so you can inspect the images and CSS values directly.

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
      "command": "npx",
      "args": ["-y", "@playwright/mcp@latest"]
    },
    "chrome-devtools": {
      "command": "npx",
      "args": ["-y", "chrome-devtools-mcp@latest"]
    },
    "astro-docs": {
      "url": "https://mcp.docs.astro.build/mcp"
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
claude mcp add -s user playwright -- npx -y @playwright/mcp@latest
claude mcp add -s user chrome-devtools -- npx -y chrome-devtools-mcp@latest
claude mcp add --transport http -s user astro-docs https://mcp.docs.astro.build/mcp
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
      "command": "npx",
      "args": ["-y", "@playwright/mcp@latest"]
    },
    "astro-docs": {
      "url": "https://mcp.docs.astro.build/mcp"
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
      "command": "npx",
      "args": ["-y", "@playwright/mcp@latest"]
    },
    "astro-docs": {
      "type": "http",
      "url": "https://mcp.docs.astro.build/mcp"
    }
  }
}
```

## 4. Verifying Connection After Setup

Once the user reloads their client:

1. Confirm the Figma MCP responds (e.g., fetch the target Figma file/node URL from the user's prompt).
2. Confirm Browser / Playwright / Chrome DevTools responds before starting live QA.
3. Also note: project-level `.mcp.json` (e.g. `"Astro docs": { "type": "http", "url": "https://mcp.docs.astro.build/mcp" }`) can be committed to the generated repo for framework docs, while personal tools (Figma, Playwright) stay global.
