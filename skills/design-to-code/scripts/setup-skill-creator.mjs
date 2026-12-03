#!/usr/bin/env node
/**
 * Install Anthropics' `skill-creator` skill pinned at commit
 * e599fbcef8b361848e833ec5e3f5de10f450dac7 into <target>/.agents/skills/skill-creator
 * so the project can author and validate its own template-specific skill.
 *
 * Usage:
 *   node setup-skill-creator.mjs [target_dir] [--gitignore]
 */

import { execFileSync } from "child_process";
import fs from "fs";
import os from "os";
import path from "path";

const COMMIT = "e599fbcef8b361848e833ec5e3f5de10f450dac7";
const REPO = "anthropics/claude-plugins-official";
const SUBPATH = "plugins/skill-creator/skills/skill-creator";
const TARBALL_URL = `https://codeload.github.com/${REPO}/tar.gz/${COMMIT}`;

async function downloadTarball(destArchive) {
  const res = await fetch(TARBALL_URL);
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} downloading ${TARBALL_URL}`);
  }
  const buf = Buffer.from(await res.arrayBuffer());
  fs.writeFileSync(destArchive, buf);
}

function copyFilteredDir(srcDir, destDir) {
  fs.mkdirSync(destDir, { recursive: true });
  for (const entry of fs.readdirSync(srcDir, { withFileTypes: true })) {
    if (entry.name === "LICENSE.txt") continue;
    const src = path.join(srcDir, entry.name);
    const dst = path.join(destDir, entry.name);
    if (entry.isDirectory()) {
      copyFilteredDir(src, dst);
    } else {
      fs.copyFileSync(src, dst);
    }
  }
}

function installViaGitSparse(destDir, tmpDir) {
  const cloneDir = path.join(tmpDir, "repo");
  execFileSync("git", ["init", cloneDir], { stdio: "pipe" });
  execFileSync(
    "git",
    [
      "-C",
      cloneDir,
      "remote",
      "add",
      "origin",
      `https://github.com/${REPO}.git`,
    ],
    { stdio: "pipe" },
  );
  execFileSync("git", ["-C", cloneDir, "sparse-checkout", "init", "--cone"], {
    stdio: "pipe",
  });
  execFileSync("git", ["-C", cloneDir, "sparse-checkout", "set", SUBPATH], {
    stdio: "pipe",
  });
  execFileSync(
    "git",
    ["-C", cloneDir, "fetch", "--depth", "1", "origin", COMMIT],
    {
      stdio: "pipe",
    },
  );
  execFileSync("git", ["-C", cloneDir, "checkout", "FETCH_HEAD"], {
    stdio: "pipe",
  });
  const sourceSkill = path.join(cloneDir, SUBPATH);
  if (!fs.existsSync(path.join(sourceSkill, "SKILL.md"))) {
    throw new Error(`skill-creator SKILL.md missing in sparse checkout`);
  }
  copyFilteredDir(sourceSkill, destDir);
}

function ensureGitignore(targetRoot) {
  const gitignorePath = path.join(targetRoot, ".gitignore");
  const entry = ".agents/skills/skill-creator";
  if (!fs.existsSync(gitignorePath)) {
    fs.writeFileSync(gitignorePath, `# skills\n${entry}\n`);
    return;
  }
  const current = fs.readFileSync(gitignorePath, "utf8");
  if (!current.split(/\r?\n/).some((line) => line.trim() === entry)) {
    const prefix = current.endsWith("\n") || current === "" ? "" : "\n";
    fs.writeFileSync(
      gitignorePath,
      `${current}${prefix}\n# skills\n${entry}\n`,
    );
  }
}

async function main() {
  const args = process.argv.slice(2);
  const addGitignore = args.includes("--gitignore");
  const positional = args.filter((a) => !a.startsWith("--"));
  const targetRoot = path.resolve(positional[0] || ".");
  const destDir = path.join(targetRoot, ".agents/skills/skill-creator");

  if (fs.existsSync(path.join(destDir, "SKILL.md"))) {
    console.log(`✅ skill-creator already installed at ${destDir}`);
    if (addGitignore) ensureGitignore(targetRoot);
    return;
  }

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "setup-skill-creator-"));
  try {
    const archivePath = path.join(tmpDir, "repo.tar.gz");
    try {
      await downloadTarball(archivePath);
      const extractDir = path.join(tmpDir, "extracted");
      fs.mkdirSync(extractDir, { recursive: true });
      execFileSync("tar", ["-xzf", archivePath, "-C", extractDir], {
        stdio: "pipe",
      });
      const topDirs = fs.readdirSync(extractDir);
      if (topDirs.length === 0) throw new Error("Empty tarball extracted");
      const sourceSkill = path.join(extractDir, topDirs[0], SUBPATH);
      if (!fs.existsSync(path.join(sourceSkill, "SKILL.md"))) {
        throw new Error(`Expected SKILL.md not found at ${sourceSkill}`);
      }
      copyFilteredDir(sourceSkill, destDir);
    } catch {
      installViaGitSparse(destDir, tmpDir);
    }

    if (addGitignore) {
      ensureGitignore(targetRoot);
    }

    console.log(
      `✅ Installed skill-creator (${COMMIT.slice(0, 7)}) into ${destDir}`,
    );
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

main().catch((err) => {
  console.error(`❌ Failed to install skill-creator: ${err.message}`);
  process.exit(1);
});
