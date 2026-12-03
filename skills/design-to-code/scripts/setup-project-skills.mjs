#!/usr/bin/env node
/**
 * Automatically install the required project skills into `<target>/.agents/skills/`
 * AND configure the matching framework MCP server in `<target>/.mcp.json`:
 *   - Astro: `astro-template-guidance` + `.mcp.json` (`"Astro docs"`)
 *   - Next.js: `nextjs-template-guidance` + `.mcp.json` (`"next-devtools"`)
 *   - `sitepins-cms-setup`
 *   - `skill-creator` (pinned at commit e599fbcef8b361848e833ec5e3f5de10f450dac7)
 *
 * Usage:
 *   node setup-project-skills.mjs [target_dir] [--framework astro|nextjs] [--gitignore] [--force] [--remote] [--no-mcp]
 */

import fs from "fs";
import path from "path";
import { ensureFrameworkMcpConfig, installSkills } from "./lib/skill-installer.mjs";

const FRAMEWORK_SKILL = {
  astro: "astro-template-guidance",
  nextjs: "nextjs-template-guidance",
};

function normalizeFramework(value) {
  if (!value) return null;
  const v = value.trim().toLowerCase();
  if (v === "astro") return "astro";
  if (v === "next" || v === "nextjs" || v === "next.js") return "nextjs";
  throw new Error(`Unsupported framework "${value}". Use "astro" or "nextjs".`);
}

function detectFramework(targetRoot) {
  const hasAstroCfg = [
    "astro.config.mjs",
    "astro.config.ts",
    "astro.config.js",
    "astro.config.cjs",
  ].some((f) => fs.existsSync(path.join(targetRoot, f)));

  const hasNextCfg = [
    "next.config.mjs",
    "next.config.ts",
    "next.config.js",
    "next.config.cjs",
  ].some((f) => fs.existsSync(path.join(targetRoot, f)));

  if (hasAstroCfg && !hasNextCfg) return "astro";
  if (hasNextCfg && !hasAstroCfg) return "nextjs";

  const pkgPath = path.join(targetRoot, "package.json");
  if (fs.existsSync(pkgPath)) {
    try {
      const pkg = JSON.parse(fs.readFileSync(pkgPath, "utf8"));
      const deps = { ...pkg.dependencies, ...pkg.devDependencies };
      if (deps.astro && !deps.next) return "astro";
      if (deps.next && !deps.astro) return "nextjs";
    } catch {
      // Ignore malformed package.json here; audit-template reports it.
    }
  }
  return null;
}

function parseArgs(argv) {
  let targetDir = ".";
  let frameworkArg = null;
  let addGitignore = false;
  let force = false;
  let remoteOnly = false;
  let skipMcp = false;

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--gitignore") {
      addGitignore = true;
    } else if (arg === "--force") {
      force = true;
    } else if (arg === "--remote") {
      remoteOnly = true;
    } else if (arg === "--no-mcp") {
      skipMcp = true;
    } else if (arg === "--framework" || arg === "--stack") {
      const nextVal = argv[i + 1];
      if (!nextVal || nextVal.startsWith("--")) {
        throw new Error(`${arg} requires a value ("astro" or "nextjs").`);
      }
      frameworkArg = nextVal;
      i += 1;
    } else if (arg.startsWith("--framework=")) {
      frameworkArg = arg.slice("--framework=".length);
    } else if (arg.startsWith("--stack=")) {
      frameworkArg = arg.slice("--stack=".length);
    } else if (!arg.startsWith("--")) {
      targetDir = arg;
    } else {
      throw new Error(`Unknown option: ${arg}`);
    }
  }

  return { targetDir, frameworkArg, addGitignore, force, remoteOnly, skipMcp };
}

async function main() {
  const { targetDir, frameworkArg, addGitignore, force, remoteOnly, skipMcp } =
    parseArgs(process.argv.slice(2));
  const targetRoot = path.resolve(targetDir);
  const framework =
    normalizeFramework(frameworkArg) || detectFramework(targetRoot);

  if (!framework) {
    throw new Error(
      'Could not detect framework ("astro" or "nextjs"). Pass --framework astro or --framework nextjs.',
    );
  }

  const requiredSkills = [
    FRAMEWORK_SKILL[framework],
    "sitepins-cms-setup",
    "skill-creator",
  ];

  const results = await installSkills(requiredSkills, targetRoot, {
    addGitignore,
    force,
    remoteOnly,
  });

  for (const item of results) {
    console.log(`✅ ${item.name} (${item.status}) -> ${item.destDir}`);
  }

  if (!skipMcp) {
    const mcpRes = ensureFrameworkMcpConfig(targetRoot, framework);
    console.log(
      `✅ .mcp.json (${mcpRes.status}: "${mcpRes.serverName}") -> ${mcpRes.path}`,
    );
  }

  console.log(
    `ℹ️  Precedence: Prioritize .agents/skills/${FRAMEWORK_SKILL[framework]}/SKILL.md FIRST (above .mcp.json docs/devtools).`,
  );
}

main().catch((err) => {
  console.error(`❌ Failed to install project skills: ${err.message}`);
  process.exit(1);
});
