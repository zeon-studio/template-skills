#!/usr/bin/env node
/**
 * Automatically install the required project skills into `<target>/.agents/skills/`
 * AND configure the matching framework MCP server in `<target>/.mcp.json`:
 *   - Astro: `astro-template-guidance` + `.mcp.json` (`"Astro docs"`)
 *   - Next.js: `nextjs-template-guidance` + `.mcp.json` (`"next-devtools"`)
 *   - `sitepins-cms-setup`
 *   - `skill-creator` (pinned at commit e599fbcef8b361848e833ec5e3f5de10f450dac7)
 *
 * Skills that are already installed are compared with the latest source and
 * replaced when they differ, so an outdated `astro-template-guidance` /
 * `nextjs-template-guidance` (or any other listed skill) is refreshed on every run.
 * Pass --no-update to leave existing skills untouched.
 *
 * Usage:
 *   node setup-project-skills.mjs [target_dir] [--framework astro|nextjs] [--only skill1,skill2] [--gitignore] [--force] [--no-update] [--remote] [--no-mcp]
 */

import crypto from "crypto";

import { execFileSync } from "child_process";
import fs from "fs";
import os from "os";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const SKILL_CREATOR_COMMIT = "e599fbcef8b361848e833ec5e3f5de10f450dac7";

const FRAMEWORK_SKILL = {
  astro: "astro-template-guidance",
  nextjs: "nextjs-template-guidance",
};

const FRAMEWORK_MCP_SERVERS = {
  astro: {
    serverName: "Astro docs",
    matchPattern: /astro/i,
    config: {
      type: "http",
      url: "https://mcp.docs.astro.build/mcp",
    },
  },
  nextjs: {
    serverName: "next-devtools",
    matchPattern: /next[-_]?devtools|\bnext\b/i,
    config: {
      command: "pnpm",
      args: ["dlx", "next-devtools-mcp@latest"],
    },
  },
};

const SKILL_REGISTRY = {
  "skill-creator": {
    name: "skill-creator",
    repo: "anthropics/claude-plugins-official",
    ref: SKILL_CREATOR_COMMIT,
    subpath: "plugins/skill-creator/skills/skill-creator",
    ignoreFiles: new Set(["LICENSE.txt", ".DS_Store"]),
  },
  "astro-template-guidance": {
    name: "astro-template-guidance",
    repo: "zeon-studio/template-skills",
    ref: "main",
    subpath: "skills/astro-template-guidance",
    ignoreFiles: new Set([".DS_Store"]),
  },
  "nextjs-template-guidance": {
    name: "nextjs-template-guidance",
    repo: "zeon-studio/template-skills",
    ref: "main",
    subpath: "skills/nextjs-template-guidance",
    ignoreFiles: new Set([".DS_Store"]),
  },
  "sitepins-cms-setup": {
    name: "sitepins-cms-setup",
    repo: "zeon-studio/template-skills",
    ref: "main",
    subpath: "skills/sitepins-cms-setup",
    ignoreFiles: new Set([".DS_Store"]),
  },
};

function resolveLocalTemplateSkillsRoot() {
  try {
    const realScriptsDir = fs.realpathSync(__dirname);
    const monorepoRoot = path.resolve(realScriptsDir, "../../..");
    if (fs.existsSync(path.join(monorepoRoot, "skills.sh.json"))) {
      return monorepoRoot;
    }
  } catch {
    // Ignore realpath failures and fall back to remote download.
  }
  return null;
}

function copyFilteredDir(srcDir, destDir, ignoreFiles = new Set([".DS_Store"])) {
  fs.mkdirSync(destDir, { recursive: true });
  for (const entry of fs.readdirSync(srcDir, { withFileTypes: true })) {
    if (ignoreFiles.has(entry.name)) continue;
    const src = path.join(srcDir, entry.name);
    const dst = path.join(destDir, entry.name);
    if (entry.isDirectory()) {
      copyFilteredDir(src, dst, ignoreFiles);
    } else {
      fs.copyFileSync(src, dst);
    }
  }
}

function hashSkillDir(dir, ignoreFiles = new Set([".DS_Store"])) {
  const hash = crypto.createHash("sha256");
  const walk = (current, rel) => {
    const entries = fs
      .readdirSync(current, { withFileTypes: true })
      .filter((entry) => !ignoreFiles.has(entry.name))
      .sort((a, b) => a.name.localeCompare(b.name));
    for (const entry of entries) {
      const relPath = rel ? `${rel}/${entry.name}` : entry.name;
      const full = path.join(current, entry.name);
      if (entry.isDirectory()) {
        walk(full, relPath);
      } else {
        hash.update(`${relPath}\0`);
        hash.update(fs.readFileSync(full));
        hash.update("\0");
      }
    }
  };
  walk(dir, "");
  return hash.digest("hex");
}

function placeSkill(srcDir, destDir, spec, replace) {
  if (!fs.existsSync(path.join(srcDir, "SKILL.md"))) {
    throw new Error(`Expected SKILL.md not found at ${srcDir}`);
  }
  if (replace && fs.existsSync(destDir)) {
    fs.rmSync(destDir, { recursive: true, force: true });
  }
  copyFilteredDir(srcDir, destDir, spec.ignoreFiles);
}

async function downloadTarball(repo, ref, destArchive) {
  const tarballUrl = `https://codeload.github.com/${repo}/tar.gz/${ref}`;
  const res = await fetch(tarballUrl);
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} downloading ${tarballUrl}`);
  }
  const buf = Buffer.from(await res.arrayBuffer());
  fs.writeFileSync(destArchive, buf);
}

// Fetch a repo@ref into tmpDir and return the directory that holds its files.
function fetchViaGitSparse(repo, ref, subpaths, tmpDir) {
  const cloneDir = path.join(tmpDir, "repo");
  execFileSync("git", ["init", cloneDir], { stdio: "pipe" });
  execFileSync(
    "git",
    ["-C", cloneDir, "remote", "add", "origin", `https://github.com/${repo}.git`],
    { stdio: "pipe" },
  );
  execFileSync("git", ["-C", cloneDir, "sparse-checkout", "init", "--cone"], {
    stdio: "pipe",
  });
  execFileSync("git", ["-C", cloneDir, "sparse-checkout", "set", ...subpaths], {
    stdio: "pipe",
  });
  execFileSync("git", ["-C", cloneDir, "fetch", "--depth", "1", "origin", ref], {
    stdio: "pipe",
  });
  execFileSync("git", ["-C", cloneDir, "checkout", "FETCH_HEAD"], {
    stdio: "pipe",
  });
  return cloneDir;
}

async function fetchRemoteRepo(repo, ref, subpaths, tmpDir) {
  try {
    const archivePath = path.join(tmpDir, "repo.tar.gz");
    await downloadTarball(repo, ref, archivePath);
    const extractDir = path.join(tmpDir, "extracted");
    fs.mkdirSync(extractDir, { recursive: true });
    execFileSync("tar", ["-xzf", archivePath, "-C", extractDir], {
      stdio: "pipe",
    });
    const topDirs = fs.readdirSync(extractDir);
    if (topDirs.length === 0) throw new Error("Empty tarball extracted");
    return path.join(extractDir, topDirs[0]);
  } catch {
    return fetchViaGitSparse(repo, ref, subpaths, tmpDir);
  }
}

function ensureGitignoreEntries(targetRoot, skillNames) {
  const gitignorePath = path.join(targetRoot, ".gitignore");
  const desired = skillNames.map((name) => `.agents/skills/${name}`);
  const existingContent = fs.existsSync(gitignorePath)
    ? fs.readFileSync(gitignorePath, "utf8")
    : "";
  const existingLines = new Set(
    existingContent.split(/\r?\n/).map((line) => line.trim()),
  );
  const missing = desired.filter((entry) => !existingLines.has(entry));
  if (missing.length === 0) return;

  const hasSkillsHeader = existingLines.has("# skills");
  const prefix =
    existingContent === "" || existingContent.endsWith("\n") ? "" : "\n";
  const header = hasSkillsHeader ? "" : `${existingContent ? "\n" : ""}# skills\n`;
  fs.writeFileSync(
    gitignorePath,
    `${existingContent}${prefix}${header}${missing.join("\n")}\n`,
  );
}

async function installSkills(
  skillNames,
  targetRoot,
  {
    addGitignore = false,
    force = false,
    update = true,
    remoteOnly = false,
  } = {},
) {
  const resolvedRoot = path.resolve(targetRoot || ".");
  const localMonorepoRoot = remoteOnly ? null : resolveLocalTemplateSkillsRoot();
  const specs = skillNames.map((name) => {
    const spec = SKILL_REGISTRY[name];
    if (!spec) {
      throw new Error(`Unknown skill "${name}".`);
    }
    return spec;
  });

  const destOf = (spec) => path.join(resolvedRoot, ".agents/skills", spec.name);
  const isInstalled = (spec) => fs.existsSync(path.join(destOf(spec), "SKILL.md"));
  const results = [];
  const toProcess = [];

  for (const spec of specs) {
    if (isInstalled(spec) && !force && !update) {
      results.push({ name: spec.name, destDir: destOf(spec), status: "exists" });
    } else {
      toProcess.push(spec);
    }
  }

  // Resolve a source directory for every skill: the local template-skills
  // checkout when this script runs from one, otherwise a single download per repo@ref.
  const sourceDirs = new Map();
  const sourceLabels = new Map();
  const pendingByGroup = new Map();
  for (const spec of toProcess) {
    const localSource = localMonorepoRoot
      ? path.join(localMonorepoRoot, spec.subpath)
      : null;
    if (localSource && fs.existsSync(path.join(localSource, "SKILL.md"))) {
      sourceDirs.set(spec.name, localSource);
      sourceLabels.set(spec.name, "local");
      continue;
    }
    const groupKey = `${spec.repo}@${spec.ref}`;
    if (!pendingByGroup.has(groupKey)) {
      pendingByGroup.set(groupKey, { repo: spec.repo, ref: spec.ref, specs: [] });
    }
    pendingByGroup.get(groupKey).specs.push(spec);
  }

  const tmpDirs = [];
  const fetchErrors = new Map();
  try {
    for (const group of pendingByGroup.values()) {
      const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "install-skills-"));
      tmpDirs.push(tmpDir);
      try {
        const repoDir = await fetchRemoteRepo(
          group.repo,
          group.ref,
          group.specs.map((spec) => spec.subpath),
          tmpDir,
        );
        for (const spec of group.specs) {
          sourceDirs.set(spec.name, path.join(repoDir, spec.subpath));
          sourceLabels.set(spec.name, `remote:${spec.ref.slice(0, 7)}`);
        }
      } catch (err) {
        for (const spec of group.specs) fetchErrors.set(spec.name, err);
      }
    }

    for (const spec of toProcess) {
      const destDir = destOf(spec);
      const installed = isInstalled(spec);
      const sourceDir = sourceDirs.get(spec.name);

      if (!sourceDir) {
        const err = fetchErrors.get(spec.name);
        if (installed) {
          // Keep the existing copy when the latest version cannot be fetched.
          results.push({
            name: spec.name,
            destDir,
            status: `exists (update check failed: ${err?.message || "no source"})`,
          });
          continue;
        }
        throw err || new Error(`No source found for "${spec.name}".`);
      }

      const label = sourceLabels.get(spec.name);
      if (!installed) {
        placeSkill(sourceDir, destDir, spec, true);
        results.push({ name: spec.name, destDir, status: `installed-${label}` });
      } else if (
        !force &&
        hashSkillDir(sourceDir, spec.ignoreFiles) ===
          hashSkillDir(destDir, spec.ignoreFiles)
      ) {
        results.push({ name: spec.name, destDir, status: "up-to-date" });
      } else {
        placeSkill(sourceDir, destDir, spec, true);
        results.push({
          name: spec.name,
          destDir,
          status: `${force ? "reinstalled" : "updated"}-${label}`,
        });
      }
    }
  } finally {
    for (const tmpDir of tmpDirs) {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  }

  if (addGitignore) {
    ensureGitignoreEntries(resolvedRoot, skillNames);
  }

  return results;
}

function ensureFrameworkMcpConfig(targetRoot, framework) {
  const entry = FRAMEWORK_MCP_SERVERS[framework];
  if (!entry) {
    throw new Error(`Unsupported framework "${framework}" for .mcp.json setup.`);
  }
  const resolvedRoot = path.resolve(targetRoot || ".");
  const mcpPath = path.join(resolvedRoot, ".mcp.json");
  let data = { mcpServers: {} };

  if (fs.existsSync(mcpPath)) {
    const parsed = JSON.parse(fs.readFileSync(mcpPath, "utf8"));
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      throw new Error(`Existing ${mcpPath} is not a JSON object.`);
    }
    data = parsed;
    if (
      !data.mcpServers ||
      typeof data.mcpServers !== "object" ||
      Array.isArray(data.mcpServers)
    ) {
      data.mcpServers = {};
    }
  }

  const alreadyPresent = Object.keys(data.mcpServers).find((k) =>
    entry.matchPattern.test(k),
  );
  if (alreadyPresent) {
    return { path: mcpPath, serverName: alreadyPresent, status: "exists" };
  }

  data.mcpServers[entry.serverName] = entry.config;
  fs.mkdirSync(resolvedRoot, { recursive: true });
  fs.writeFileSync(mcpPath, `${JSON.stringify(data, null, 2)}\n`);
  return { path: mcpPath, serverName: entry.serverName, status: "added" };
}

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
  let onlyArg = null;
  let addGitignore = false;
  let force = false;
  let update = true;
  let remoteOnly = false;
  let skipMcp = false;

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--gitignore") {
      addGitignore = true;
    } else if (arg === "--force") {
      force = true;
    } else if (arg === "--no-update") {
      update = false;
    } else if (arg === "--remote") {
      remoteOnly = true;
    } else if (arg === "--no-mcp") {
      skipMcp = true;
    } else if (arg === "--only") {
      const nextVal = argv[i + 1];
      if (!nextVal || nextVal.startsWith("--")) {
        throw new Error(
          '--only requires comma-separated skill names (e.g. "skill-creator").',
        );
      }
      onlyArg = nextVal;
      i += 1;
    } else if (arg.startsWith("--only=")) {
      onlyArg = arg.slice("--only=".length);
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

  return {
    targetDir,
    frameworkArg,
    onlyArg,
    addGitignore,
    force,
    update,
    remoteOnly,
    skipMcp,
  };
}

async function main() {
  const {
    targetDir,
    frameworkArg,
    onlyArg,
    addGitignore,
    force,
    update,
    remoteOnly,
    skipMcp,
  } = parseArgs(process.argv.slice(2));
  const targetRoot = path.resolve(targetDir);

  const onlySkills = onlyArg
    ? onlyArg
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean)
    : null;

  if (onlyArg && (!onlySkills || onlySkills.length === 0)) {
    throw new Error(
      '--only requires at least one skill name (e.g. "skill-creator").',
    );
  }

  const framework =
    normalizeFramework(frameworkArg) || detectFramework(targetRoot);

  if (!onlySkills && !framework) {
    throw new Error(
      'Could not detect framework ("astro" or "nextjs"). Pass --framework astro or --framework nextjs.',
    );
  }

  const requiredSkills = onlySkills || [
    FRAMEWORK_SKILL[framework],
    "sitepins-cms-setup",
    "skill-creator",
  ];

  const results = await installSkills(requiredSkills, targetRoot, {
    addGitignore,
    force,
    update,
    remoteOnly,
  });

  for (const item of results) {
    console.log(`✅ ${item.name} (${item.status}) -> ${item.destDir}`);
  }

  if (!skipMcp && !onlySkills && framework) {
    const mcpRes = ensureFrameworkMcpConfig(targetRoot, framework);
    console.log(
      `✅ .mcp.json (${mcpRes.status}: "${mcpRes.serverName}") -> ${mcpRes.path}`,
    );
  }

  if (framework && requiredSkills.includes(FRAMEWORK_SKILL[framework])) {
    console.log(
      `ℹ️  Precedence: Prioritize .agents/skills/${FRAMEWORK_SKILL[framework]}/SKILL.md FIRST (above .mcp.json docs/devtools).`,
    );
  }
}

main().catch((err) => {
  console.error(`❌ Failed to install project skills: ${err.message}`);
  process.exit(1);
});
