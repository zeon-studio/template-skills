# Content Management

This skill explains how to manage content collections within this Next.js template architecture.

> **Multilingual repo?** (see `references/detect-mode.md`) Content lives under a locale folder first, `src/content/<locale>/<collection>/` (e.g. `en/blog/post-1.md`), with identical filenames per locale, and the content helpers are `async` and locale-aware. See `references/website/i18n-guidance.md` sections 3–4. Frontmatter and image rules here still apply.

## Content Architecture

Content is driven by Markdown (`.md`) files located in the `src/content/` directory. Bodies are rendered as MDX through `next-mdx-remote` (`src/layouts/helpers/MDXContent.tsx`), so shortcodes from `src/layouts/shortcodes/` work inside `.md` files. Nextplate's `getSinglePage` only reads `.md` files, so don't create `.mdx` files unless the parser in `src/lib/contentParser.ts` accepts them.

> [!IMPORTANT]
> **Content Verification Required:** Because this skill is used across multiple templates, the collections and frontmatter schemas listed below are **JUST EXAMPLES**. Collections may be missing, renamed, or have different required fields depending on the specific template. **You MUST ALWAYS verify the available collections by listing the contents of `src/content/` and inspect existing markdown files to understand the actual frontmatter schema before creating or editing content.**

## Example Content Structure (Verify Before Use)

Common examples often found here include:

- **Blog Posts**: `src/content/blog/`
- **Authors**: `src/content/authors/`
- **Pages**: `src/content/pages/`
- **Single pages and reusable sections**: `src/content/homepage/`, `about/`, `contact/` (each an `_index.md`), and `src/content/sections/`

Categories and tags have no folder in Nextplate. Their pages are built from the `categories` and `tags` of the blog posts, so a new term appears as soon as a post uses it.

## Frontmatter Schema

Every markdown file must start with YAML frontmatter.

### Required Fields for Blog Posts (`src/content/blog/`)

- `title`: String. The main title of the post.
- `date`: ISO Date string (e.g., `2022-04-04T05:00:00Z`).
- `description`: String. Short summary used for lists and SEO.
- `image`: String. Path to the cover image (starts with `/images/`).

### Optional Fields

- `meta_title`: String. Used for SEO if different from `title`.
- `categories`: Array of strings (e.g., `["Application", "Data"]`).
- `tags`: Array of strings (e.g., `["nextjs", "tailwind"]`).
- `author`: String. Must match the `title` of a file in `src/content/authors/`, and the filename must be the same name in kebab-case (`John Doe` → `john-doe.md`), or the author link leads to a 404.
- `draft`: Boolean (`true`/`false`). If `true`, the post is hidden, in `pnpm dev` too. A post with a future `date` is hidden the same way.

To preview hidden posts, run `BUILD_DRAFTS=true pnpm dev` or `BUILD_FUTURE=true pnpm dev` (single-language Nextplate; check `src/lib/contentParser.ts` for these names). Never set them for a production build.

**Drafts can leak through search:** in Nextplate 5.9.0, `scripts/jsonGenerator.mjs` checks `draft` on an object that doesn't contain it, so drafts still land in the search index with their full text. Check `.json/search.json` before you publish a site with drafts. To fix it, return `[]` for a file when `data.draft` is true.

## File Naming Conventions

- Use kebab-case for filenames: `my-new-post.md`
- The filename (without extension) becomes the URL slug (e.g., `/blog/my-new-post`).
- For folder/section index pages, check the existing folder convention first — Nextplate and current Themefisher Next.js templates use `_index.md` (loaded with `getListPage("<folder>/_index.md")`; `getSinglePage` skips `_`-prefixed files). Some older templates use `-index.md`.

## Image Handling

- Images should be placed in `public/images/`.
- Reference them in frontmatter or content using the absolute path relative to `public`: `/images/my-image.jpg`.
- Example: `![Alt text](/images/my-image.jpg)`

## Common Mistakes / What NOT to do

- **DO NOT** use relative paths for images like `../../public/images/my-image.jpg`. Always use absolute paths starting with `/` (e.g., `/images/...`).
- **DO NOT** put content files outside of `src/content/`. The content parsers are hardcoded to look in this directory.
- **DO NOT** misspell frontmatter keys (e.g., using `category` instead of `categories`). The site will fail to render the taxonomy if keys do not match exactly.
