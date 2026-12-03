#!/usr/bin/env node
/**
 * Install Anthropics' `skill-creator` skill pinned at commit
 * e599fbcef8b361848e833ec5e3f5de10f450dac7 into <target>/.agents/skills/skill-creator
 * so the project can author and validate its own template-specific skill.
 *
 * Usage:
 *   node setup-skill-creator.mjs [target_dir] [--gitignore] [--force]
 */

import { installSkills } from "./lib/skill-installer.mjs";

async function main() {
  const args = process.argv.slice(2);
  const addGitignore = args.includes("--gitignore");
  const force = args.includes("--force");
  const positional = args.filter((a) => !a.startsWith("--"));
  const targetRoot = positional[0] || ".";

  const [res] = await installSkills(["skill-creator"], targetRoot, {
    addGitignore,
    force,
  });
  console.log(`✅ ${res.name} (${res.status}) -> ${res.destDir}`);
}

main().catch((err) => {
  console.error(`❌ Failed to install skill-creator: ${err.message}`);
  process.exit(1);
});
