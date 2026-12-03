# MCP Preflight & Global Setup Guide

Before extracting a Figma design or running live browser/PageSpeed checks, verify which MCP servers are active in your current session.

## 1. Required & Recommended MCPs

| Capability | Recommended MCP Server | Purpose | When Required |
| --- | --- | --- | --- |
| **Figma Design** | `figma` (`https://mcp.figma.com/mcp`) or `figma-desktop` (`http://127.0.0.1:3845/mcp`) | Read frames, layout specs, screenshots, typography, colors, and SVG/image assets | Whenever the design source is a Figma URL/file |
| **Browser & QA** | `playwright` (`@playwright/mcp@latest`) or `chrome-devtools` (`chrome-devtools-mcp@latest`) | Inspect live design references, test 4 responsive viewports, run Lighthouse audits | Whenever inspecting a URL, testing live UI, or running PageSpeed audits (unless built-in browser tool is already present) |
| **Astro Docs** | `astro-docs` (`https://mcp.docs.astro.build/mcp`) | Secondary API lookup for Astro 6/7 (Fonts API, Content Layer, config) — follow `astro-template-guidance` first | Recommended for Astro (auto-added to `.mcp.json`) |
| **Next.js DevTools** | `next-devtools` (`npx -y next-devtools-mcp@latest`) | Secondary runtime/error & App Router API inspection — follow `nextjs-template-guidance` first | Recommended for Next.js (auto-added to `.mcp.json`) |

## 2. Preflight Check Workflow

1. Run the safe, read-only MCP preflight check (inspects only server names across global IDE configs and workspace `.mcp.json`, never prints secrets):

   ```bash
   node <path-to-design-to-code>/scripts/check-mcp.mjs . --framework <astro|nextjs>
   ```

2. Compare that report with the MCP tools actually active in your current session:
   - Do you have Figma tools (e.g., `get_design_context`, `get_screenshot`, `get_metadata`)?
   - Do you have browser/Playwright/Chrome DevTools tools (or a built-in browser subagent)?
   - If building Astro, is `astro-docs` connected? If building Next.js, is `next-devtools` connected?
3. **Report status and ask the user if any relevant MCP is missing or unauthenticated (even if the user pasted a screenshot like `design.png`):**
   - Tell the user clearly what is connected vs missing (e.g., `chrome-devtools ✅`, `figma ❌`, `astro-docs ❌`).
   - Present the global config snippet below for their AI client so they only configure it **once globally** across all projects.
   - Ask whether they want to **(a) pause and connect the missing MCP(s)** (plus complete Figma OAuth & reload) OR **(b) proceed with local screenshots/assets & built-in framework skills**.
   - **Never guess Figma measurements from memory** when a Figma link is used, and **never silently modify global `~/.gemini/...`, `~/.claude.json`, or `~/.cursor/...` files without explicit user approval**.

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
    },
    "next-devtools": {
      "command": "npx",
      "args": ["-y", "next-devtools-mcp@latest"]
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
claude mcp add -s user next-devtools -- npx -y next-devtools-mcp@latest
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
    },
    "next-devtools": {
      "command": "npx",
      "args": ["-y", "next-devtools-mcp@latest"]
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
    },
    "next-devtools": {
      "type": "stdio",
      "command": "npx",
      "args": ["-y", "next-devtools-mcp@latest"]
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
   - **Next.js:** `{ "mcpServers": { "next-devtools": { "command": "npx", "args": ["-y", "next-devtools-mcp@latest"] } } }`
