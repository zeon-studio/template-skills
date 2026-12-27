# llms.txt & Markdown Pages

> For websites (Nextplate). Web apps use different rules; see `references/webapp/llms-txt.md`.

Next.js templates can publish an AI-readable copy of the site. A post-build script turns the built HTML into:

| Output | Content |
| --- | --- |
| `/llms.txt` | Index of pages with title, link, and description |
| `/llms-full.txt` | Content of every page in one file |
| `/about.md`, `/blog/post-1.md`, `/index.md` | One Markdown file per page |

Pages also return their Markdown version when a client requests them with `Accept: text/markdown`.

> **Verify first:** check that `scripts/llmsGenerator.mjs`, the `llms` block in `src/config/config.json`, and the script in `package.json` exist. Older templates have none of them, or a version that only writes the two `.txt` files. In both cases use "Add it to a template" below.

## How it works

1. `pnpm build` runs `next build`, then `postbuild` runs `node scripts/llmsGenerator.mjs`. `pnpm generate-llms` reruns only the generator and needs an existing `.next` build.
2. Prerendered pages are read from `.next/server/app`. Pages rendered on request are fetched from the freshly built server, anonymously and without following redirects, so pages that redirect to a login are skipped. Dynamic routes without `generateStaticParams` can't be listed and are skipped too.
3. The content is the page's `<main>` element. The title is the first heading, the description is the meta description.
4. Files are written to `public/` and are gitignored. `.generated/llms-manifest.json` records them, so files of deleted pages are removed on the next run.
5. `next.config.mjs` rewrites `Accept: text/markdown` requests to the `.md` file and sends `Vary: Accept`.

`scripts/llmsRoutes.mjs` decides which pages are listed. The generator and `next.config.mjs` both import it, so change matching rules only there.

## Generate the `.md` file of a page

There is no command for a single page; the generator always writes all of them. After you add or change a page:

```bash
pnpm build
```

The build runs the generator in `postbuild`. Check the result (`/blog/my-post` as the example):

```bash
cat public/blog/my-post.md
```

`pnpm generate-llms` alone is enough only when you changed the `llms` settings or the generator. It reads the last build, so it doesn't see new content.

If the file is missing, check in this order:

1. The page is a draft or has a future date.
2. A pattern in `llms.exclude` matches it.
3. `llms.generate_individual_md` is `false`.
4. It is a dynamic route without `generateStaticParams`, or it redirects or returns an error to a signed-out visitor.
5. The `build` or `postbuild` script doesn't run `llmsGenerator.mjs`.

If the file exists but has no text, the page loads its content only in the browser.

## Configuration (`src/config/config.json` → `llms`)

```json
"llms": {
  "generate_llms_txt": true,
  "generate_llms_full_txt": true,
  "generate_individual_md": true,
  "include": [],
  "exclude": ["/blog/page/"]
}
```

- `generate_individual_md` controls both the `.md` files and the `Accept: text/markdown` rewrites.
- `exclude` removes pages. `include` adds back pages that `exclude` removed; it is not an allow-list.
- Links use `site.base_url`, so it must be the real domain.

| Pattern | Matches |
| --- | --- |
| `/blog` | Only `/blog` |
| `/blog/` or `/blog/**` | `/blog` and everything below it |
| `/blog/*` | One segment below `/blog`, such as `/blog/post-1` |
| `/` | Every page |

`/api` and paths starting with `_` are always skipped.

## Multilingual templates

Only one language is generated: English, or the default locale when there is no English. Write `include` and `exclude` patterns without the locale prefix. Use the scripts and `next.config.mjs` from the `multilingual` branch; the `main` versions don't know about `[locale]`.

## Add it to a template

Copy from the matching branch of [nextplate](https://github.com/zeon-studio/nextplate) (`main` for single-language, `multilingual` for `next-intl`) instead of writing a new generator:

1. Copy `scripts/llmsGenerator.mjs` and `scripts/llmsRoutes.mjs`.
2. `pnpm add -D node-html-parser turndown`
3. Add the `llms` block above to `src/config/config.json`. Exclude pagination, thank-you, and private pages.
4. In `package.json`, add `"generate-llms": "node scripts/llmsGenerator.mjs"` and append `node scripts/llmsGenerator.mjs` to `postbuild` (keep `next-sitemap` if it is there). If the project has no `postbuild`, use `"build": "… && next build && node scripts/llmsGenerator.mjs"`.
5. Merge the `markdownPages` constant, `rewrites()`, and `headers()` from nextplate's `next.config.mjs` into the project's config. Keep the project's own rewrites. The `main` branch needs `output: "standalone"` to include pages rendered on request.
6. Add to `.gitignore`: `/public/**/*.md`, `/public/llms.txt`, `/public/llms-full.txt`, `.generated`. First check that `public/` holds no committed `.md` files.
7. Compare the paths the scripts use (`site.base_url`, `site.base_path`, `metadata.meta_description`, the page's `<main>`) with the project.

### Static export (`output: "export"`)

Rewrites and headers don't work in a static export, so there is no `Accept: text/markdown` support. `next build` also copies `public/` to `out/` before the generator runs, so the new files miss the deploy. Copy the generated files from `public/` to the same paths in `out/` after the generator, and leave out step 5.

## Verify

```bash
pnpm build
cat public/llms.txt
pnpm preview
```

(`preview` runs `next start`; some templates call it `start`.)

With the server running:

```bash
curl -i -H "Accept: text/markdown" http://localhost:3000/about
```

Expect `content-type: text/markdown`. The same URL without the header must still return HTML. Read `llms.txt` once and confirm that it lists no private, draft, or pagination pages.

## Common Mistakes / What NOT to do

- **DO NOT** edit or commit `public/llms.txt`, `public/llms-full.txt`, or the generated `.md` files. Edit the content or config and rebuild.
- **DO NOT** run the generator before `next build`; it reads the build output.
- **DO NOT** leave `site.base_url` on a placeholder; every link in `llms.txt` uses it.
- **DO NOT** treat `exclude` as access control. It only keeps a page out of these files.
