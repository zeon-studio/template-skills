# Page and Site Configuration

This skill explains how to configure global settings, navigation, social links, and SEO metadata in this Next.js template.

> **Multilingual repo?** (see `references/detect-mode.md`) There is no `menu.json`: each locale has `src/config/menu.<locale>.json` (loaded by `getLocaleMenu` in `src/app/[locale]/layout.tsx`), UI strings live in `src/i18n/<locale>.json`, and locales are configured in `config.json` → `internationalization`. See `references/website/i18n-guidance.md`.

## Global Configuration Files

The primary configuration files are located in `src/config/`. These are JSON files that control various aspects of the site.

> [!IMPORTANT]
> **Configuration Verification Required:** Because this skill is used across multiple templates, the JSON files and schemas listed below are **JUST EXAMPLES**. Configuration files may be missing, renamed, or contain completely different keys depending on the specific template. **You MUST ALWAYS verify the existence of files in `src/config/` and read their actual contents before attempting to read or modify any configuration values.**

## Example Configuration Files (Verify Before Use)

Common examples often found here include:

### `src/config/config.json`

This is the master configuration file for the site.

- **`site`**: Contains basic site info like `title`, `base_url`, `favicon`, `logo` paths, and logo dimensions. To host under a sub-path, set `base_path` (such as `/docs`) and keep `base_url` as the domain only. `next/link` adds the path on its own; wrap image sources and plain `<a>`, `<img>`, and `<video>` paths in `withBasePath` from `@/lib/utils/basePath`. If that file is missing, the project is older and `base_path` has no effect there.
- **`settings`**: Controls feature flags like `search`, `searchable_folders`, `sticky_header`, `theme_switcher`, `default_theme` (dark/light/system), `pagination` limits, and `blog_folder`.
- **`announcement`**, **`navigation_button`**, **`google_tag_manager`**, **`disqus`**: Optional features. Turn them off with `enable: false`. Nextplate ships with Disqus on and a demo `shortname`; replace it or turn it off.
- **`params`**: Contains global parameters like `contact_form_action` and `copyright` text. While `contact_form_action` is `#`, contact form messages go nowhere; set the URL of a form service.
- **`metadata`**: Global SEO defaults (`meta_author`, `meta_image`, `meta_description`).
- **`llms`**: Controls the files generated for AI agents (`generate_llms_txt`, `generate_llms_full_txt`, `generate_individual_md`) and which pages they cover (`include`, `exclude`). See `references/website/llms-txt.md` for the pattern rules.

### `src/config/menu.json`

Controls the header and footer navigation menus.

- **`main`**: Array of objects for the header menu (`name`, `url`). For a dropdown, add `hasChildren: true` and `children`.
- **`footer`**: Array of objects for footer links.

### `src/config/social.json`

Contains links to social media profiles. Used by the `<Social />` component.

- In Nextplate / Themefisher Next.js templates, `social.json` commonly stores a `"main"` array of objects: `{ "name": "github", "icon": "FaGithub", "link": "https://github.com/..." }` (some older templates use flat keys like `"facebook": "https://..."`). Verify `src/config/social.json` and `Social.tsx` first.

### `src/config/theme.json`

Controls colors and fonts. See `references/website/styling-and-theming.md` for details.

## SEO Metadata

SEO is handled dynamically, with fallbacks:

1. **Per-Page Basis**: Defined in the frontmatter of individual markdown files (`title`, `meta_title`, `description`, `image`).
2. **Global Fallback**: If a specific page lacks SEO fields, the system falls back to `config.json` -> `metadata`.

The `<SeoMeta />` component in `src/layouts/partials/SeoMeta.tsx` orchestrates this metadata injection into the `<head>`.

**Sitemap and `robots.txt`:** `next-sitemap` creates both after the build with the domain from the `SITE_URL` environment variable, not from `base_url`. Without it they point to `https://example.com`, so set `SITE_URL` on the host or change the fallback in `next-sitemap.config.js`.

## Common Mistakes / What NOT to do

- **DO NOT** delete keys from `config.json` or `menu.json` unless you are sure the code doesn't depend on them. If you want to disable a feature, check if there is an `enable: false` toggle instead.
- **DO NOT** hardcode navigation links directly into header or footer components. Always use `menu.json` to keep configuration centralized.
- **DO NOT** use relative paths for `base_url` in `config.json`. It must be a fully qualified URL (e.g., `https://yourdomain.com`).
