# Content Management

This skill explains how to manage content collections within this Astro template architecture.

> **Multilingual repo?** (see `detect-mode.md`) Content lives one level deeper, in `src/content/<collection>/<contentDir>/` (e.g. `blog/english/post-1.md`), with identical filenames per language, and `getListPage`/`getSinglePage` take a `lang` argument. See `i18n-guidance.md` sections 3–4. Everything else here (Zod schema, frontmatter, images) still applies.

## Content Architecture

Content is driven by Markdown (`.md`) and MDX (`.mdx`) files located in the `src/content/` directory and managed via the **Astro Content Collections API**.

> [!IMPORTANT]
> **Content Verification Required:** Because this skill is used across multiple templates, the collections and frontmatter schemas listed below are **JUST EXAMPLES**. Collections may be missing, renamed, or have different required fields depending on the specific template. **You MUST ALWAYS verify the available collections by listing the contents of `src/content/` and read `src/content.config.ts` to understand the actual frontmatter schema before creating or editing content.**

## Example Content Structure (Verify Before Use)

Common examples often found here include:

- **Blog Posts**: `src/content/blog/`
- **Authors**: `src/content/authors/`
- **Pages**: `src/content/pages/`
- **Taxonomies**: E.g., `src/content/categories/`, `src/content/tags/`

## Frontmatter Schema (`src/content.config.ts`)

Unlike simpler systems, this template validates frontmatter with Zod in `src/content.config.ts` (using `defineCollection` from `astro:content`, `glob` from `astro/loaders`, and `z` from `astro/zod`; older templates may import `z` from `astro:content`, so follow what the file already imports). If a markdown file's frontmatter violates the schema, the Astro build fails.

**Always read `src/content.config.ts` for the exact required fields and types for a given collection.**

Common fields often include:

- `title`: String. The main title of the post.
- `date`: ISO Date string (e.g., `2022-04-04T05:00:00Z`).
- `description`: String. Short summary used for lists and SEO.
- `image`: String. Path to the cover image (starts with `/images/`).
- `draft`: Boolean (`true`/`false`).

## File Naming Conventions

- Use kebab-case for filenames: `my-new-post.md`
- The filename (without extension) usually becomes the URL slug (e.g., `/blog/my-new-post`), depending on `src/content.config.ts` and the route's `getStaticPaths`.
- For folder/section index pages, check the existing folder convention first — Themefisher Astro templates commonly use `-index.md` (loaded via `getListPage(collection, "-index")`, while `getSinglePage(collection)` skips `-`-prefixed index entries and `draft: true` items).

## Image Handling

- **Astroplate convention (`public/images/`):** Place images in `public/images/` and reference them in frontmatter/markdown with root-relative paths (`/images/my-image.jpg`). Components render them through `ImageMod.astro` (`import.meta.glob("/public/images/...")` + Astro `<Image />` with `sharp`).
- **Astro `image()` schema convention (`src/assets/images/`):** Some themes validate images with Astro's `image()` Zod helper in `src/content.config.ts` and store them under `src/assets/images/` using relative frontmatter paths (e.g., `../../assets/images/hero.jpg`). Verify `src/content.config.ts` before adding images.
- Example: `![Alt text](/images/my-image.jpg)`

## Common Mistakes / What NOT to do

- **DO NOT** guess frontmatter keys. Read `src/content.config.ts` to know exactly what is required (e.g., whether `author` is required or has a default value).
- **DO NOT** use relative paths for images like `../../public/images/my-image.jpg`. Always use absolute paths starting with `/` (e.g., `/images/...`).
- **DO NOT** put content files outside of `src/content/`. Astro Content Collections strictly parse only this directory.
