# Page and Site Configuration

This skill explains how to configure global settings, navigation, social links, and SEO metadata in this Astro template.

> **Multilingual repo?** (see `detect-mode.md`) There is no `menu.json`: each language has `src/config/menu.<lang>.json`, UI strings live in `src/i18n/<lang>.json`, languages are listed in `src/config/language.json`, and `config.json` → `settings` adds `default_language`, `disable_languages`, and `default_language_in_subdir`. See `i18n-guidance.md`.

## Global Configuration Files

The primary configuration files are located in `src/config/`. These are JSON files that control various aspects of the site.

> [!IMPORTANT]
> **Configuration Verification Required:** Because this skill is used across multiple templates, the JSON files and schemas listed below are **JUST EXAMPLES**. Configuration files may be missing, renamed, or contain completely different keys depending on the specific template. **You MUST ALWAYS verify the existence of files in `src/config/` and read their actual contents before attempting to read or modify any configuration values.**

## Example Configuration Files (Verify Before Use)

Common examples often found here include:

### `src/config/config.json`

This is the master configuration file for the site.

- **`site`**: Contains basic site info like `title`, `base_url`, `base_path`, `trailing_slash`, `favicon`, `logo` paths, and logo dimensions.
- **`settings`**: Controls feature flags like `search`, `sticky_header`, `theme_switcher`, `default_theme` (`light`, `dark`, or `system`), `pagination` (posts per page), and `summary_length`. `blog_folder` does not move the blog: the route and collection names are fixed in `src/pages/blog/`, so leave it as `blog`.
- **`announcement`**: The dismissible top bar (`enable`, `content`, `expire_days`). In a multilingual repo the text is the `announcement` key in `src/i18n/<lang>.json`.
- **`navigation_button`**, **`google_tag_manager`**, **`disqus`**: Each has an `enable` flag.
- **`params`**: Contains global parameters like `contact_form_action` and `copyright` text.
- **`metadata`**: Global SEO defaults (`meta_author`, `meta_image`, `meta_description`).
- **`llms`**: Controls the files generated for AI agents (`generate_llms_txt`, `generate_llms_full_txt`, `generate_individual_md`) and which pages they cover (`include`, `exclude`). See `references/llms-txt.md` for the pattern rules.

**Hosting under a sub-path:** set `site.base_path` (such as `/docs`) and keep `base_url` as the domain only. Optimized images, scripts, and Markdown links get the path automatically. Wrap other internal links and `public/` files in `withBasePath` from `@/lib/utils/basePath`; in a multilingual repo `slugSelector` already does it for links. Raw HTML links in content need the path written by hand. If `basePath.ts` is missing, the project is older and most links break under a sub-path.

### `src/config/menu.json`

Controls the header and footer navigation menus.

- **`main`**: Array of objects for the header menu (`name`, `url`). Supports nested menus.
- **`footer`**: Array of objects for footer links.

### `src/config/social.json`

Contains links to social media profiles. Used by the `Social.astro` component.

- In Astroplate and current Astro themes, `social.json` stores a `"main"` array of objects: `{ "name": "github", "icon": "FaGithub", "link": "https://github.com/..." }` (using React Icons names like `FaFacebook`, `FaXTwitter`, `FaGithub`, `FaLinkedin`).
- Some templates omit icons or hide entries with an empty `link`; verify `src/config/social.json` and `Social.astro` first.

### `src/config/theme.json`

Controls colors and fonts. See `references/styling-and-theming.md` for details.

## SEO Metadata

SEO is handled dynamically, with fallbacks:

1. **Per-Page Basis**: Defined in the frontmatter of individual markdown files (`title`, `meta_title`, `description`, `image`).
2. **Global Fallback**: If a specific page lacks SEO fields, the system falls back to `config.json` -> `metadata`.

In Astroplate the `<head>` tags (title, description, Open Graph, Twitter, canonical, noindex) are rendered by `src/layouts/Base.astro` from the `title`, `meta_title`, `description`, `image`, `canonical`, and `noindex` props each page passes to `<Base>`. There is no separate SEO component; some other Astro themes add one, so check `Base.astro` first.

## Common Mistakes / What NOT to do

- **DO NOT** delete keys from `config.json` or `menu.json` unless you are sure the code doesn't depend on them. If you want to disable a feature, check if there is an `enable: false` toggle instead.
- **DO NOT** hardcode navigation links directly into header or footer components. Always use `menu.json` to keep configuration centralized.
- **DO NOT** use relative paths for `base_url` in `config.json`. It must be a fully qualified URL (e.g., `https://yourdomain.com`).
