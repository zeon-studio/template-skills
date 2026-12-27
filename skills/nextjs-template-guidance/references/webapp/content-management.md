# Content Management (Web App)

> For web apps built from Authplate. For websites, use the files directly in `references/`.

The public pages read Markdown from `src/content/`. App data (users, subscriptions, anything created in the app) lives in the database, not here.

| Folder | Used by |
| --- | --- |
| `pages/` | Standalone pages such as `/privacy-policy`, one file per page |
| `blog/` | Blog posts; `_index.md` is the listing page |
| `about/_index.md`, `contact/_index.md` | `/about` and `/contact` |
| `homepage/_index.md`, `sections/`, `pricing/index.md` | Sample content that no page renders by default. The `CallToAction` and `Testimonials` partials are made for the files in `sections/`. |

The pricing shown on the homepage comes from `src/config/pricing.ts`, not from `pricing/index.md`. Use `homepage/_index.md` when you build a public landing page (`references/webapp/adding-new-pages.md`).

## Blog post

`src/content/blog/my-post.md` becomes `/blog/my-post`:

```markdown
---
title: "My Post"
meta_title: ""
description: "Short summary for lists and search engines"
date: 2026-01-15T05:00:00Z
image: "/images/my-post.png"
categories: ["Application"]
tags: ["nextjs"]
author: "Jane Doe"
draft: false
---

Post content.
```

- `draft: true` or a future `date` hides the post.
- Only `.md` files are read. Files starting with `_` are listing pages.
- Images go in `public/images/` and are referenced as `/images/…`.

## Reading content in a page

`src/lib/contentParser.ts`:

- `getListPage("about/_index.md")` returns `{ frontmatter, content }` of one file.
- `getSinglePage("blog")` returns all published entries of a folder, each with `slug`.

Render Markdown text with `markdownify` from `@/lib/utils/textConverter`, and full content with `MDXContent` from `@/helpers/MDXContent`.

## After changing content

`pnpm dev` and `pnpm build` regenerate the JSON index in `.json/`. If the dev server is already running, run `pnpm generate-json`.

## Common Mistakes / What NOT to do

- **DO NOT** use relative image paths such as `../../public/images/a.png`.
- **DO NOT** misspell frontmatter keys (`category` instead of `categories`).
- **DO NOT** put private information in `src/content/`; it is published, and also copied to the `llms.txt` files.
