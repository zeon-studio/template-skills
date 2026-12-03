/**
 * Shared installer utility for installing pinned external or framework/CMS
 * skills into `<target>/.agents/skills/<name>` without duplicated fetch/git/copy logic.
 */

import { execFileSync } from "child_process";
import fs from "fs";
import os from "os";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const SKILL_CREATOR_COMMIT = "e599fbcef8b361848e833ec5e3f5de10f450dac7";

export const SKILL_REGISTRY = {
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
    const realLibDir = fs.realpathSync(__dirname);
    const monorepoRoot = path.resolve(realLibDir, "../../../..");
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

function placeSkill(srcDir, destDir, spec, force) {
  if (!fs.existsSync(path.join(srcDir, "SKILL.md"))) {
    throw new Error(`Expected SKILL.md not found at ${srcDir}`);
  }
  if (force && fs.existsSync(destDir)) {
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

function installGroupViaGitSparse(repo, ref, specs, targetRoot, tmpDir, force) {
  const cloneDir = path.join(tmpDir, "repo");
  const subpaths = specs.map((s) => s.subpath);
  execFileSync("git", ["init", cloneDir], { stdio: "pipe" });
  execFileSync(
    "git",
    ["-C", cloneDir, "remote", "add", "origin", `https://github.com/${repo}.git`],
    { stdio: "pipe" },
  );
  execFileSync("git", ["-C", cloneDir, "sparse-checkout", "init", "--cone"], {
    stdio: "pipe",
  });
  execFileSync(
    "git",
    ["-C", cloneDir, "sparse-checkout", "set", ...subpaths],
    { stdio: "pipe" },
  );
  execFileSync(
    "git",
    ["-C", cloneDir, "fetch", "--depth", "1", "origin", ref],
    { stdio: "pipe" },
  );
  execFileSync("git", ["-C", cloneDir, "checkout", "FETCH_HEAD"], {
    stdio: "pipe",
  });

  for (const spec of specs) {
    const destDir = path.join(targetRoot, ".agents/skills", spec.name);
    placeSkill(path.join(cloneDir, spec.subpath), destDir, spec, force);
  }
}

async function installRemoteGroup(repo, ref, specs, targetRoot, force) {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "install-skills-"));
  try {
    const archivePath = path.join(tmpDir, "repo.tar.gz");
    try {
      await downloadTarball(repo, ref, archivePath);
      const extractDir = path.join(tmpDir, "extracted");
      fs.mkdirSync(extractDir, { recursive: true });
      execFileSync("tar", ["-xzf", archivePath, "-C", extractDir], {
        stdio: "pipe",
      });
      const topDirs = fs.readdirSync(extractDir);
      if (topDirs.length === 0) throw new Error("Empty tarball extracted");
      for (const spec of specs) {
        const destDir = path.join(targetRoot, ".agents/skills", spec.name);
        const sourceDir = path.join(extractDir, topDirs[0], spec.subpath);
        placeSkill(sourceDir, destDir, spec, force);
      }
    } catch {
      installGroupViaGitSparse(repo, ref, specs, targetRoot, tmpDir, force);
    }
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

export function ensureGitignoreEntries(targetRoot, skillNames) {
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

/**
 * Install one or more named skills into `<targetRoot>/.agents/skills/<name>`.
 */
export async function installSkills(
  skillNames,
  targetRoot,
  { addGitignore = false, force = false, remoteOnly = false } = {},
) {
  const resolvedRoot = path.resolve(targetRoot || ".");
  const localMonorepoRoot = remoteOnly ? null : resolveLocalTemplateSkillsRoot();
  const pendingByGroup = new Map();
  const results = [];

  for (const name of skillNames) {
    const spec = SKILL_REGISTRY[name];
    if (!spec) {
      throw new Error(`Unknown skill "${name}".`);
    }
    const destDir = path.join(resolvedRoot, ".agents/skills", spec.name);
    if (!force && fs.existsSync(path.join(destDir, "SKILL.md"))) {
      results.push({ name: spec.name, destDir, status: "exists" });
      continue;
    }

    if (localMonorepoRoot) {
      const localSource = path.join(localMonorepoRoot, spec.subpath);
      if (fs.existsSync(path.join(localSource, "SKILL.md"))) {
        placeSkill(localSource, destDir, spec, force);
        results.push({ name: spec.name, destDir, status: "installed-local" });
        continue;
      }
    }

    const groupKey = `${spec.repo}@${spec.ref}`;
    if (!pendingByGroup.has(groupKey)) {
      pendingByGroup.set(groupKey, { repo: spec.repo, ref: spec.ref, specs: [] });
    }
    pendingByGroup.get(groupKey).specs.push(spec);
  }

  for (const group of pendingByGroup.values()) {
    await installRemoteGroup(
      group.repo,
      group.ref,
      group.specs,
      resolvedRoot,
      force,
    );
    for (const spec of group.specs) {
      results.push({
        name: spec.name,
        destDir: path.join(resolvedRoot, ".agents/skills", spec.name),
        status: `installed-remote:${spec.ref.slice(0, 7)}`,
      });
    }
  }

  if (addGitignore) {
    ensureGitignoreEntries(resolvedRoot, skillNames);
  }

  return results;
}
