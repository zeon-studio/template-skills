#!/usr/bin/env node
/**
 * Audit a generated Astro or Next.js template against design-to-code rules,
 * Standard template architecture contracts and sp-core Sitepins rules.
 */

import { execFileSync } from "child_process";
import fs from "fs";
import path from "path";

const ALLOWED_FIELD_TYPES = new Set([
  "string",
  "number",
  "boolean",
  "Date",
  "media",
  "gallery",
  "Array",
  "object",
  "color",
]);

const ALLOWED_ARRAY_SUBTYPES = new Set([
  "string",
  "number",
  "boolean",
  "object",
]);
const ALLOWED_REF_TYPES = new Set(["static", "folder", "file"]);
const SINGLETON_SCHEMA_NAMES = new Set(["homepage", "about", "contact"]);
const GENERIC_SKILLS = new Set([
  "find-skills",
  "skill-creator",
  "astro-template-guidance",
  "nextjs-template-guidance",
  "sitepins-cms-setup",
  "design-to-code",
  // shipped with the Nextplate and Authplate repositories
  "next-best-practices",
  "template-guidance",
  "better-auth",
  "shadcn",
  "taste-skill",
]);

function readJson(filePath, errors) {
  try {
    return JSON.parse(fs.readFileSync(filePath, "utf8"));
  } catch (err) {
    errors.push(`Invalid JSON in ${filePath}: ${err.message}`);
    return null;
  }
}

function listFilesRecursive(dir, exts) {
  if (!fs.existsSync(dir)) return [];
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...listFilesRecursive(full, exts));
    } else if (!exts || exts.some((ext) => entry.name.endsWith(ext))) {
      results.push(full);
    }
  }
  return results;
}

// Single-language (main branch) vs multilingual (multilingual branch) structure.
// Next.js web apps (Authplate) keep colors in src/styles/theme.css instead of theme.json.
// Mirrors the project type signals in nextjs-template-guidance references/detect-mode.md.
function detectWebApp(root, isNext) {
  if (!isNext) return false;
  try {
    const pkg = JSON.parse(
      fs.readFileSync(path.join(root, "package.json"), "utf8"),
    );
    return Boolean(
      { ...pkg.dependencies, ...pkg.devDependencies }["better-auth"],
    );
  } catch {
    return false; // package.json problems are reported by validatePackages.
  }
}

// The framework guidance skill's references/detect-mode.md is the source of truth;
// this only mirrors its signals so the audit checks the right files.
function detectLanguageMode(root, isAstro, isNext) {
  const exists = (rel) => fs.existsSync(path.join(root, rel));
  const mode = { multilingual: false, languages: [], contentDirs: [] };

  if (
    isAstro &&
    (exists("src/config/language.json") || exists("src/pages/[...lang]"))
  ) {
    mode.multilingual = true;
    const langs = exists("src/config/language.json")
      ? JSON.parse(
          fs.readFileSync(path.join(root, "src/config/language.json"), "utf8"),
        )
      : [];
    if (Array.isArray(langs)) {
      mode.languages = langs.map((l) => l.languageCode).filter(Boolean);
      mode.contentDirs = langs
        .map((l) => l.contentDir || l.languageCode)
        .filter(Boolean);
    }
  } else if (
    isNext &&
    (exists("src/app/[locale]") || exists("src/i18n/routing.ts"))
  ) {
    mode.multilingual = true;
    try {
      const cfg = JSON.parse(
        fs.readFileSync(path.join(root, "src/config/config.json"), "utf8"),
      );
      mode.languages = (cfg.internationalization?.locales || [])
        .map((l) => l.value)
        .filter(Boolean);
      mode.contentDirs = [...mode.languages];
    } catch {
      // config.json problems are reported by validateConfigsAndTheme.
    }
  }
  return mode;
}

function validateLanguageFiles(root, isAstro, isNext, mode, errors, warnings) {
  if (!mode.multilingual) {
    for (const rel of [
      "src/config/language.json",
      "src/pages/[...lang]",
      "src/app/[locale]",
    ]) {
      if (fs.existsSync(path.join(root, rel))) {
        warnings.push(
          `Single-language project contains multilingual file ${rel}.`,
        );
      }
    }
    return;
  }

  if (mode.languages.length === 0) {
    errors.push(
      isAstro
        ? "Multilingual Astro project: src/config/language.json is missing or lists no languages."
        : "Multilingual Next.js project: config.json → internationalization.locales is missing or empty.",
    );
    return;
  }

  if (fs.existsSync(path.join(root, "src/config/menu.json"))) {
    warnings.push(
      "Multilingual project still has src/config/menu.json; menus belong in src/config/menu.<lang>.json.",
    );
  }

  for (const lang of mode.languages) {
    for (const rel of [
      `src/config/menu.${lang}.json`,
      `src/i18n/${lang}.json`,
    ]) {
      const full = path.join(root, rel);
      if (!fs.existsSync(full))
        errors.push(`Missing ${rel} for language "${lang}".`);
      else readJson(full, errors);
    }
  }

  const contentRoot = path.join(root, "src/content");
  if (!fs.existsSync(contentRoot)) return;

  if (isNext) {
    for (const dir of mode.contentDirs) {
      if (!fs.existsSync(path.join(contentRoot, dir))) {
        errors.push(`Missing src/content/${dir}/ for locale "${dir}".`);
      }
    }
  }

  if (isAstro) {
    const collections = fs
      .readdirSync(contentRoot, { withFileTypes: true })
      .filter((d) => d.isDirectory())
      .map((d) => d.name);
    for (const collection of collections) {
      for (const dir of mode.contentDirs) {
        if (!fs.existsSync(path.join(contentRoot, collection, dir))) {
          warnings.push(
            `src/content/${collection}/ has no "${dir}/" folder; every collection needs one folder per language contentDir.`,
          );
        }
      }
    }
  }
}

function validateWebAppTheme(root, errors) {
  const themePath = path.join(root, "src/styles/theme.css");
  if (!fs.existsSync(themePath)) {
    errors.push("Missing src/styles/theme.css (web app color tokens).");
    return;
  }
  const css = fs.readFileSync(themePath, "utf8");
  for (const token of ["--body-color", "--primary-color"]) {
    if (!css.includes(`${token}:`)) {
      errors.push(`src/styles/theme.css does not define ${token}.`);
    }
  }
}

function validateLlms(root, isAstro, isWebApp, errors, warnings) {
  const ext = isAstro ? "js" : "mjs";
  const candidates = [`scripts/llmsGenerator.${ext}`, "scripts/llmsGenerator.mjs"];
  if (!candidates.some((rel) => fs.existsSync(path.join(root, rel)))) {
    warnings.push(
      `Missing scripts/llmsGenerator.${ext}; llms.txt and per-page .md files are not generated (see the framework skill's llms-txt.md).`,
    );
    return;
  }

  try {
    const { scripts = {} } = JSON.parse(
      fs.readFileSync(path.join(root, "package.json"), "utf8"),
    );
    const buildScripts = `${scripts.build || ""} ${scripts.postbuild || ""}`;
    if (!/llmsGenerator|generate-llms/.test(buildScripts)) {
      warnings.push(
        "scripts/llmsGenerator exists but neither build nor postbuild runs it.",
      );
    }
  } catch {
    // package.json problems are reported by validatePackages.
  }

  if (isWebApp) {
    let exclude = [];
    try {
      const config = JSON.parse(
        fs.readFileSync(path.join(root, "src/config/config.json"), "utf8"),
      );
      exclude = config.llms?.exclude || [];
    } catch {
      return; // config.json problems are reported by validateConfigsAndTheme.
    }
    if (!exclude.includes("/dashboard")) {
      errors.push(
        'config.json llms.exclude is missing "/dashboard"; private pages must not be listed in llms.txt.',
      );
    }
  }
}

function validateConfigsAndTheme(root, mode, isWebApp, errors, warnings) {
  let configFiles = ["config.json", "menu.json", "social.json", "theme.json"];
  if (isWebApp) {
    configFiles = ["config.json", "menu.json"];
  } else if (mode.multilingual) {
    configFiles = ["config.json", "social.json", "theme.json"];
  }
  for (const cfgFile of configFiles) {
    const full = path.join(root, "src/config", cfgFile);
    if (!fs.existsSync(full)) {
      errors.push(`Missing src/config/${cfgFile}.`);
    } else {
      readJson(full, errors);
    }
  }

  if (isWebApp) {
    validateWebAppTheme(root, errors);
    return;
  }

  const themePath = path.join(root, "src/config/theme.json");
  if (!fs.existsSync(themePath)) return;
  const theme = readJson(themePath, errors);
  if (!theme) return;

  const fontFamilies = Object.keys(theme.fonts?.font_family || {}).filter(
    (k) => !k.includes("_type"),
  );
  if (fontFamilies.length === 0) {
    errors.push("theme.json has no font_family entries.");
  } else if (fontFamilies.length > 2) {
    warnings.push(
      `theme.json defines ${fontFamilies.length} font families (${fontFamilies.join(", ")}); keep to <= 2 (primary, secondary).`,
    );
  }

  const defaultColors = theme.colors?.default ?? theme.colors ?? {};
  const themeColorKeys = Object.keys(defaultColors.theme_color || {});
  const textColorKeys = Object.keys(defaultColors.text_color || {});
  const colorCount = themeColorKeys.length + textColorKeys.length;
  if (colorCount === 0) {
    errors.push("theme.json has no theme_color/text_color keys.");
  } else if (colorCount > 12) {
    warnings.push(
      `theme.json defines ${colorCount} default color variables; keep the palette minimal (ideally <= 10 semantic tokens).`,
    );
  }

  const rampKeys = [...themeColorKeys, ...textColorKeys].filter((k) =>
    /-(50|100|200|300|400|500|600|700|800|900|950)$/.test(k),
  );
  if (rampKeys.length > 0) {
    warnings.push(
      `theme.json uses numeric shade ramp keys (${rampKeys.join(", ")}); prefer minimal semantic tokens + Tailwind opacity modifiers.`,
    );
  }
}

function validateStylesAndHardcodedHex(root, warnings) {
  const hasThemeGen =
    fs.existsSync(path.join(root, "scripts/themeGenerator.js")) ||
    fs.existsSync(path.join(root, "scripts/themeGenerator.mjs"));
  const hasMainCss =
    fs.existsSync(path.join(root, "src/styles/main.css")) ||
    fs.existsSync(path.join(root, "src/styles/global.css"));

  if (!hasMainCss) {
    warnings.push("Missing src/styles/main.css (or global.css).");
  }
  if (
    hasThemeGen &&
    !fs.existsSync(path.join(root, "src/styles/generated-theme.css"))
  ) {
    warnings.push(
      "scripts/themeGenerator exists but src/styles/generated-theme.css has not been generated yet.",
    );
  }

  const uiDirs = ["src/layouts", "src/pages", "src/app"]
    .map((d) => path.join(root, d))
    .filter((d) => fs.existsSync(d));

  const hexClassRe =
    /(?:bg|text|border|from|to|via|ring|fill|stroke)-\[#[0-9a-fA-F]{3,8}\]/g;
  for (const dir of uiDirs) {
    for (const file of listFilesRecursive(dir, [".astro", ".tsx", ".jsx"])) {
      const content = fs.readFileSync(file, "utf8");
      const matches = content.match(hexClassRe);
      if (matches?.length) {
        warnings.push(
          `${path.relative(root, file)}: hardcoded hex Tailwind classes (${[...new Set(matches)].join(", ")}); use theme tokens instead.`,
        );
      }
    }
  }
}

function validateContentAndSeo(root, isAstro, isNext, errors, warnings) {
  const contentDir = path.join(root, "src/content");
  if (!fs.existsSync(contentDir)) {
    errors.push("Missing src/content/ directory.");
  } else if (listFilesRecursive(contentDir, [".md", ".mdx"]).length === 0) {
    errors.push("src/content/ exists but contains no .md/.mdx files.");
  }

  if (isAstro) {
    const hasContentConfig =
      fs.existsSync(path.join(root, "src/content.config.ts")) ||
      fs.existsSync(path.join(root, "src/content/config.ts"));
    if (!hasContentConfig) {
      errors.push("Astro project is missing src/content.config.ts.");
    }
    if (!fs.existsSync(path.join(root, "src/pages/404.astro"))) {
      warnings.push("Missing src/pages/404.astro.");
    }
  }

  if (isNext) {
    const hasNotFound = [
      "src/app/not-found.tsx",
      "src/app/not-found.jsx",
      "src/app/[locale]/not-found.tsx",
      "src/app/[locale]/not-found.jsx",
    ].some((rel) => fs.existsSync(path.join(root, rel)));
    if (!hasNotFound) {
      warnings.push(
        "Missing not-found.tsx (src/app/ for single-language, src/app/[locale]/ for multilingual).",
      );
    }
  }

  const dataDir = path.join(root, "src/data");
  if (fs.existsSync(dataDir) && listFilesRecursive(dataDir).length > 0) {
    warnings.push(
      "src/data/ contains files; move editable content into src/content/ so Sitepins CMS can manage it.",
    );
  }

  if (!fs.existsSync(path.join(root, "public/robots.txt"))) {
    warnings.push("Missing public/robots.txt for SEO.");
  }
}

function validateDocsAndSkills(root, isAstro, isNext, errors, warnings) {
  const agentsPath = path.join(root, "AGENTS.md");
  if (!fs.existsSync(agentsPath)) {
    errors.push("Missing AGENTS.md at project root.");
  } else {
    const agentsText = fs.readFileSync(agentsPath, "utf8");
    if (
      !agentsText.includes(".agents/skills/") &&
      !agentsText.includes("SKILL.md")
    ) {
      warnings.push(
        "AGENTS.md does not link to a template skill in .agents/skills/.",
      );
    }
  }

  const skillsRoot = path.join(root, ".agents/skills");
  if (!fs.existsSync(skillsRoot)) {
    errors.push("Missing .agents/skills/ directory.");
    return;
  }

  const requiredSkills = ["skill-creator", "sitepins-cms-setup"];
  if (isAstro) requiredSkills.push("astro-template-guidance");
  if (isNext) requiredSkills.push("nextjs-template-guidance");

  for (const reqSkill of requiredSkills) {
    if (!fs.existsSync(path.join(skillsRoot, reqSkill, "SKILL.md"))) {
      errors.push(
        `Missing .agents/skills/${reqSkill}/SKILL.md (run \`node <path-to-design-to-code>/scripts/setup-project-skills.mjs .\` to install required skills).`,
      );
    }
  }

  const skillDirs = fs
    .readdirSync(skillsRoot, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name)
    .filter((name) => !GENERIC_SKILLS.has(name));

  const customSkills = skillDirs.filter((name) =>
    fs.existsSync(path.join(skillsRoot, name, "SKILL.md")),
  );
  if (customSkills.length === 0) {
    errors.push(
      "Missing template-specific skill (.agents/skills/<project-slug>-guide/SKILL.md).",
    );
  } else {
    for (const skillName of customSkills) {
      const text = fs.readFileSync(
        path.join(skillsRoot, skillName, "SKILL.md"),
        "utf8",
      );
      if (!text.startsWith("---")) {
        errors.push(
          `.agents/skills/${skillName}/SKILL.md is missing YAML frontmatter.`,
        );
      }
    }
  }

  if (isAstro || isNext) {
    const mcpPath = path.join(root, ".mcp.json");
    if (!fs.existsSync(mcpPath)) {
      errors.push(
        "Missing .mcp.json at project root (run `node <path-to-design-to-code>/scripts/setup-project-skills.mjs .` to add the framework MCP and required skills).",
      );
    } else {
      const mcp = readJson(mcpPath, errors);
      const serverNames = Object.keys(mcp?.mcpServers || {});
      if (isAstro && !serverNames.some((n) => /astro/i.test(n))) {
        errors.push(
          '.mcp.json is missing the Astro MCP server ("Astro docs").',
        );
      }
      if (isNext && !serverNames.some((n) => /next/i.test(n))) {
        errors.push(
          '.mcp.json is missing the Next.js MCP server ("next-devtools").',
        );
      }
    }
  }
}

function validateSchemaFields(fields, schemaRel, errors) {
  if (!Array.isArray(fields)) return;
  for (const field of fields) {
    if (!field?.type || !ALLOWED_FIELD_TYPES.has(field.type)) {
      errors.push(
        `${schemaRel}: invalid Sitepins field type "${field?.type}" on "${field?.name}".`,
      );
    }
    if (
      field?.type === "Array" &&
      field.subType &&
      !ALLOWED_ARRAY_SUBTYPES.has(field.subType)
    ) {
      errors.push(
        `${schemaRel}: invalid Array subType "${field.subType}" on "${field.name}".`,
      );
    }
    if (
      field?.isDropdown &&
      field.referenceType &&
      !ALLOWED_REF_TYPES.has(field.referenceType)
    ) {
      errors.push(
        `${schemaRel}: invalid referenceType "${field.referenceType}" on "${field.name}".`,
      );
    }
    if (Array.isArray(field?.fields)) {
      validateSchemaFields(field.fields, schemaRel, errors);
    }
  }
}

function validateSitepins(root, errors, warnings) {
  const cfgPath = path.join(root, ".sitepins/config.json");
  if (!fs.existsSync(cfgPath)) {
    errors.push("Missing .sitepins/config.json.");
    return;
  }

  const cfg = readJson(cfgPath, errors);
  if (!cfg) return;

  if ("custom-commit" in cfg && !("customCommit" in cfg)) {
    warnings.push(
      '.sitepins/config.json uses legacy "custom-commit"; sp-core uses camelCase "customCommit".',
    );
  }

  for (const key of ["content", "media", "public"]) {
    const val = cfg[key];
    if (typeof val !== "string" || !val) {
      errors.push(`.sitepins/config.json missing "${key}".`);
      continue;
    }
    if (val.startsWith("/")) {
      errors.push(
        `.sitepins/config.json "${key}" must not start with "/": ${val}`,
      );
    } else if (!fs.existsSync(path.join(root, val))) {
      errors.push(`.sitepins/config.json "${key}" path does not exist: ${val}`);
    }
  }

  for (const cfgEntry of cfg.configs || []) {
    if (typeof cfgEntry !== "string") continue;
    if (cfgEntry.startsWith("/")) {
      errors.push(
        `.sitepins/config.json configs entry must not start with "/": ${cfgEntry}`,
      );
    } else if (!fs.existsSync(path.join(root, cfgEntry))) {
      errors.push(
        `.sitepins/config.json configs path does not exist: ${cfgEntry}`,
      );
    }
  }

  const publicDir =
    typeof cfg.public === "string" && cfg.public ? cfg.public : "public";
  const manifestPath = path.join(root, publicDir, ".well-known/sitepins.json");
  if (!fs.existsSync(manifestPath)) {
    warnings.push(`Missing ${publicDir}/.well-known/sitepins.json manifest.`);
  } else {
    readJson(manifestPath, errors);
  }

  const schemaDir = path.join(root, ".sitepins/schema");
  if (fs.existsSync(schemaDir)) {
    for (const schemaFile of listFilesRecursive(schemaDir, [".json"])) {
      const rel = path.relative(root, schemaFile);
      const stem = path.basename(schemaFile, ".json");
      if (SINGLETON_SCHEMA_NAMES.has(stem)) {
        warnings.push(
          `${rel}: schema targets singleton "${stem}"; Sitepins schemas belong only on growing collections.`,
        );
      }
      const schema = readJson(schemaFile, errors);
      if (!schema) continue;
      if (!schema.file || !fs.existsSync(path.join(root, schema.file))) {
        errors.push(`${rel}: example "file" does not exist: ${schema.file}`);
      }
      validateSchemaFields(schema.template, rel, errors);
    }
  }

  const snippetDir = path.join(root, ".sitepins/snippet");
  if (fs.existsSync(snippetDir)) {
    for (const snippetFile of listFilesRecursive(snippetDir, [".json"])) {
      const rel = path.relative(root, snippetFile);
      const snippet = readJson(snippetFile, errors);
      if (snippet && !snippet.label) {
        errors.push(`${rel}: snippet is missing "label".`);
      }
    }
  }
}

function extractMajor(spec) {
  if (typeof spec !== "string") return null;
  if (/^(workspace:|catalog:|npm:|file:|link:|git\+|https?:)/.test(spec)) {
    return null;
  }
  const match = spec.match(/(\d+)\.\d+/);
  return match ? Number(match[1]) : null;
}

const PACKAGE_FLOOR_RULES = [
  {
    // No fixed floor: new sites must be on the latest Astro major (checked live).
    name: "astro",
    latest: true,
    severity: "error",
    reason: "new sites start on the latest Astro release (`pnpm add astro@latest`)",
  },
  {
    name: "tailwindcss",
    minMajor: 4,
    severity: "error",
    reason: "required for Tailwind CSS v4 @theme workflow",
  },
  {
    name: "@tailwindcss/vite",
    minMajor: 4,
    severity: "error",
    reason: "required for Tailwind CSS v4 Vite integration",
  },
  {
    name: "@tailwindcss/postcss",
    minMajor: 4,
    severity: "error",
    reason: "required for Tailwind CSS v4 PostCSS integration",
  },
  {
    name: "next",
    minMajor: 15,
    severity: "error",
    reason:
      "required for modern Next.js App Router baseline (install latest via `pnpm add next`)",
  },
  {
    name: "react",
    minMajor: 19,
    severity: "warning",
    reason: "current Astro/Next templates target React 19+",
  },
];

const DEV_ONLY_TOOLING = new Set([
  "tailwindcss",
  "@tailwindcss/vite",
  "@tailwindcss/postcss",
  "@tailwindcss/forms",
  "@tailwindcss/typography",
  "concurrently",
  "@astrojs/check",
  "prettier",
  "eslint",
]);

// Latest published major from the registry, or null when it can't be reached.
function latestMajor(name) {
  try {
    const out = execFileSync("pnpm", ["view", name, "version"], {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
      timeout: 20000,
    });
    return extractMajor(out.trim());
  } catch {
    return null;
  }
}

function validatePackages(root, isAstro, isNext, errors, warnings) {
  const pkgPath = path.join(root, "package.json");
  if (!fs.existsSync(pkgPath)) return;

  const pkg = readJson(pkgPath, errors);
  if (!pkg) return;

  const deps = pkg.dependencies || {};
  const devDeps = pkg.devDependencies || {};
  const allDeps = { ...deps, ...devDeps };

  for (const rule of PACKAGE_FLOOR_RULES) {
    const spec = allDeps[rule.name];
    if (!spec) continue;
    const major = extractMajor(spec);
    if (major === null) continue;
    if (rule.latest) {
      const latest = latestMajor(rule.name);
      if (latest === null) {
        warnings.push(
          `Could not check the latest "${rule.name}" version (registry unreachable); make sure package.json uses the latest release.`,
        );
      } else if (major < latest) {
        const msg = `package.json "${rule.name}": "${spec}" is not the latest major (v${latest}); ${rule.reason}.`;
        if (rule.severity === "error") errors.push(msg);
        else warnings.push(msg);
      }
      continue;
    }
    if (major < rule.minMajor) {
      const msg = `package.json "${rule.name}": "${spec}" is below major v${rule.minMajor} (${rule.reason}).`;
      if (rule.severity === "error") errors.push(msg);
      else warnings.push(msg);
    }
  }

  for (const tool of DEV_ONLY_TOOLING) {
    if (Object.hasOwn(deps, tool)) {
      warnings.push(
        `package.json lists build/dev tool "${tool}" in dependencies; move it to devDependencies.`,
      );
    }
  }

  if (typeof pkg.packageManager === "string") {
    const pmMatch = pkg.packageManager.match(/^pnpm@(\d+)\./);
    if (pmMatch && Number(pmMatch[1]) < 11) {
      warnings.push(
        `package.json "packageManager" (${pkg.packageManager}) looks outdated; detect with \`pnpm --version\` instead of hardcoding old pnpm versions.`,
      );
    }
  }

  const scripts = pkg.scripts || {};
  if (isAstro && !scripts.check) {
    warnings.push(
      'package.json is missing a "check" script (e.g., "astro check").',
    );
  }
  if (isNext && !scripts.typecheck) {
    warnings.push(
      'package.json is missing a "typecheck" script (e.g., "tsc --noEmit").',
    );
  }
}

function main() {
  const target = path.resolve(process.argv[2] || ".");
  const errors = [];
  const warnings = [];

  if (!fs.existsSync(path.join(target, "package.json"))) {
    errors.push("Missing package.json at target root.");
  }

  const isAstro = [
    "astro.config.mjs",
    "astro.config.ts",
    "astro.config.js",
  ].some((f) => fs.existsSync(path.join(target, f)));
  const isNext = ["next.config.mjs", "next.config.ts", "next.config.js"].some(
    (f) => fs.existsSync(path.join(target, f)),
  );
  if (!isAstro && !isNext) {
    warnings.push("Neither astro.config.* nor next.config.* detected at root.");
  }

  const isWebApp = detectWebApp(target, isNext);
  if (isNext) {
    console.log(`ℹ️  Project type: ${isWebApp ? "web app" : "website"}`);
  }

  let mode = { multilingual: false, languages: [], contentDirs: [] };
  try {
    mode = detectLanguageMode(target, isAstro, isNext);
  } catch (err) {
    errors.push(`Could not read language config: ${err.message}`);
  }
  console.log(
    `ℹ️  Language mode: ${
      mode.multilingual
        ? `multilingual (${mode.languages.join(", ") || "no languages found"})`
        : "single-language"
    }`,
  );

  validatePackages(target, isAstro, isNext, errors, warnings);
  validateContentAndSeo(target, isAstro, isNext, errors, warnings);
  validateConfigsAndTheme(target, mode, isWebApp, errors, warnings);
  validateLlms(target, isAstro, isWebApp, errors, warnings);
  validateLanguageFiles(target, isAstro, isNext, mode, errors, warnings);
  validateStylesAndHardcodedHex(target, warnings);
  validateDocsAndSkills(target, isAstro, isNext, errors, warnings);
  validateSitepins(target, errors, warnings);

  for (const w of warnings) console.log(`⚠️  ${w}`);
  for (const e of errors) console.error(`❌ ${e}`);

  if (errors.length > 0) {
    console.error(`\nAudit failed with ${errors.length} error(s).`);
    process.exit(1);
  }
  console.log(`\n✅ Template audit passed (${warnings.length} warning(s)).`);
}

main();
