#!/usr/bin/env node
/**
 * Safe read-only MCP preflight check for `design-to-code`.
 * Inspects ONLY server names (never prints tokens, headers, or env values)
 * across common global AI client configs and workspace `.mcp.json`.
 *
 * Usage:
 *   node check-mcp.mjs [target_dir] [--framework astro|nextjs]
 */

import fs from "fs";
import os from "os";
import path from "path";

function normalizeFramework(value) {
  if (!value) return null;
  const v = value.trim().toLowerCase();
  if (v === "astro") return "astro";
  if (v === "next" || v === "nextjs" || v === "next.js") return "nextjs";
  return null;
}

function detectFramework(targetRoot) {
  const hasAstro = [
    "astro.config.mjs",
    "astro.config.ts",
    "astro.config.js",
  ].some((f) => fs.existsSync(path.join(targetRoot, f)));
  const hasNext = [
    "next.config.mjs",
    "next.config.ts",
    "next.config.js",
  ].some((f) => fs.existsSync(path.join(targetRoot, f)));
  if (hasAstro && !hasNext) return "astro";
  if (hasNext && !hasAstro) return "nextjs";
  return null;
}

function readJsonKeys(filePath, keyPaths) {
  if (!fs.existsSync(filePath)) return { exists: false, names: [] };
  try {
    const data = JSON.parse(fs.readFileSync(filePath, "utf8"));
    const names = new Set();
    for (const keyPath of keyPaths) {
      const obj = data?.[keyPath];
      if (obj && typeof obj === "object" && !Array.isArray(obj)) {
        for (const k of Object.keys(obj)) names.add(k);
      }
    }
    return { exists: true, names: [...names] };
  } catch {
    return { exists: true, names: [] };
  }
}

function readTomlMcpKeys(filePath) {
  if (!fs.existsSync(filePath)) return { exists: false, names: [] };
  try {
    const text = fs.readFileSync(filePath, "utf8");
    const names = new Set();
    for (const line of text.split(/\r?\n/)) {
      const m = line.match(/^\s*\[mcp_servers\.([^\].\s"]+|"[^"]+")\]/);
      if (m) names.add(m[1].replace(/^"|"$/g, ""));
    }
    return { exists: true, names: [...names] };
  } catch {
    return { exists: true, names: [] };
  }
}

function collectSources(homeDir, targetRoot) {
  const appData =
    process.platform === "darwin"
      ? path.join(homeDir, "Library/Application Support")
      : process.env.APPDATA || path.join(homeDir, ".config");

  const sources = [
    {
      label: "Antigravity global (~/.gemini/config/mcp_config.json)",
      ...readJsonKeys(path.join(homeDir, ".gemini/config/mcp_config.json"), [
        "mcpServers",
      ]),
    },
    {
      label: "Claude Code global (~/.claude.json)",
      ...readJsonKeys(path.join(homeDir, ".claude.json"), ["mcpServers"]),
    },
    {
      label: "Cursor global (~/.cursor/mcp.json)",
      ...readJsonKeys(path.join(homeDir, ".cursor/mcp.json"), ["mcpServers"]),
    },
    {
      label: "Codex global (~/.codex/config.toml)",
      ...readTomlMcpKeys(path.join(homeDir, ".codex/config.toml")),
    },
    {
      label: "VS Code user mcp.json",
      ...readJsonKeys(path.join(appData, "Code/User/mcp.json"), [
        "servers",
        "mcpServers",
      ]),
    },
    {
      label: "Workspace (.mcp.json)",
      ...readJsonKeys(path.join(targetRoot, ".mcp.json"), ["mcpServers"]),
    },
  ];

  return sources.filter((s) => s.exists);
}

const CAPABILITIES = [
  {
    id: "figma",
    label: "Figma MCP (figma / figma-desktop)",
    matches: (name) => /figma/i.test(name),
    neededFor: () => "Design specs, tokens, and SVG/image export (recommended for all designs; required for Figma URLs)",
    applies: () => true,
  },
  {
    id: "browser",
    label: "Browser QA MCP (chrome-devtools / playwright)",
    matches: (name) => /chrome[-_]?devtools|playwright/i.test(name),
    neededFor: () => "Live URL inspection, 4-viewport visual QA, and Lighthouse/PageSpeed 100 audit",
    applies: () => true,
  },
  {
    id: "astro-docs",
    label: "Astro Docs MCP (astro-docs)",
    matches: (name) => /astro[-_]?docs|\bastro\b/i.test(name),
    neededFor: () => "Secondary API lookup under astro-template-guidance (auto-added to .mcp.json)",
    applies: (fw) => !fw || fw === "astro",
  },
  {
    id: "next-devtools",
    label: "Next.js DevTools MCP (next-devtools)",
    matches: (name) => /next[-_]?devtools|next[-_]?docs/i.test(name),
    neededFor: () => "Secondary runtime/API lookup under nextjs-template-guidance (auto-added to .mcp.json)",
    applies: (fw) => !fw || fw === "nextjs",
  },
];

function parseArgs(argv) {
  let targetDir = ".";
  let framework = null;
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--framework" || arg === "--stack") {
      framework = normalizeFramework(argv[i + 1]);
      i += 1;
    } else if (arg.startsWith("--framework=")) {
      framework = normalizeFramework(arg.slice("--framework=".length));
    } else if (!arg.startsWith("--")) {
      targetDir = arg;
    }
  }
  return { targetDir, framework };
}

function main() {
  const { targetDir, framework: fwArg } = parseArgs(process.argv.slice(2));
  const targetRoot = path.resolve(targetDir);
  const framework = fwArg || detectFramework(targetRoot);
  const homeDir = process.env.DESIGN_TO_CODE_HOME || os.homedir();

  const sources = collectSources(homeDir, targetRoot);
  const allServerNames = [
    ...new Set(sources.flatMap((s) => s.names)),
  ];

  console.log(`=== MCP Preflight (${framework || "framework unspecified"}) ===`);
  if (sources.length === 0) {
    console.log("No known AI client MCP config files detected.");
  } else {
    console.log("Checked configs:");
    for (const s of sources) {
      console.log(
        `  - ${s.label}: ${s.names.length ? s.names.join(", ") : "(none configured)"}`,
      );
    }
  }

  console.log(
    "\nDesigner-Facing Check (check active session tools FIRST; translate to plain non-dev words):",
  );
  const designerCaps = CAPABILITIES.filter(
    (cap) => cap.id === "figma" || cap.id === "browser",
  );
  const frameworkCaps = CAPABILITIES.filter(
    (cap) => cap.applies(framework) && cap.id !== "figma" && cap.id !== "browser",
  );

  const missingDesigner = [];
  for (const cap of designerCaps) {
    const found = allServerNames.filter((n) => cap.matches(n));
    if (found.length > 0) {
      console.log(`  ✅ ${cap.label}: found [${found.join(", ")}]`);
    } else if (cap.id === "browser") {
      console.log(
        `  ℹ️ ${cap.label}: not in static MCP files (mark ✅ Ready if active via IDE plugin or built-in browser tool)`,
      );
    } else {
      console.log(
        `  ❌ ${cap.label}: not connected globally — ${cap.neededFor()}`,
      );
      missingDesigner.push(cap.id);
    }
  }

  console.log(
    "\nHandled Automatically in Phase 4 (`.mcp.json` — do NOT ask the designer to configure):",
  );
  for (const cap of frameworkCaps) {
    const found = allServerNames.filter((n) => cap.matches(n));
    const status =
      found.length > 0
        ? `already configured [${found.join(", ")}]`
        : "auto-added to project `.mcp.json` in Phase 4";
    console.log(`  • ${cap.label}: ${status}`);
  }

  console.log("\nNext Step for Agent:");
  if (missingDesigner.length > 0) {
    console.log(
      `  Use \`ask_question\` in plain, non-technical words (never paste raw config paths or JSON upfront). Only show setup steps if the designer wants to connect Figma (or if no browser preview tool is active).`,
    );
  } else {
    console.log(
      "  All designer-facing connections found in configs — confirm Figma sign-in / browser preview availability and ask to proceed cleanly.",
    );
  }
  console.log(
    "  Precedence: Always prioritize astro-template-guidance / nextjs-template-guidance on top of Astro docs / next-devtools MCP.",
  );
}

main();
