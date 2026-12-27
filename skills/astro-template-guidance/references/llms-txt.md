# llms.txt & Markdown Pages

Astro templates can publish an AI-readable copy of the site. A post-build script turns the built HTML into:

| Output | Content |
| --- | --- |
| `/llms.txt` | Index of pages with title, link, and description |
| `/llms-full.txt` | Content of every page in one file |
| `/about.md`, `/blog/post-1.md`, `/index.md` | One Markdown file per page |

> **Verify first:** check that `scripts/llmsGenerator.js`, the `llms` block in `src/config/config.json`, and the script in `package.json` exist. If any is missing, use "Add it to a template" below.

## How it works

1. `pnpm build` runs `astro build`, then `node scripts/llmsGenerator.js`. `pnpm generate-llms` reruns only the generator and needs an existing `dist/`.
2. It reads the HTML files in `dist/` (`dist/client/` when the site uses server output) and writes the results to the same folder. Nothing goes to `public/`, and `dist/` is already gitignored.
3. With server output, static routes that have no HTML file are fetched from the site at `site.base_url` if it responds, otherwise from a temporary server started from `dist/server/entry.mjs`. Dynamic (`[param]`) routes rendered on request are skipped.
4. The content is the page's `<main>` element, without `nav`, `header`, `footer`, and `aside`. The title is the first heading, the description is the meta description.

The files are served by URL (`/about.md`). Astro templates have no `Accept: text/markdown` support; that needs a rule on the host or a middleware, so don't promise it.

## Generate the `.md` file of a page

There is no command for a single page; the generator always writes all of them. After you add or change a page:

```bash
pnpm build
```

The build runs the generator at the end. Check the result (`/blog/my-post` as the example):

```bash
cat dist/blog/my-post.md
```

`pnpm generate-llms` alone is enough only when you changed the `llms` settings or the generator. It reads the last build, so it doesn't see new content.

If the file is missing, check in this order:

1. The page is a draft.
2. `llms.exclude` matches it, or `llms.include` is set and doesn't.
3. `llms.generate_individual_md` is `false`.
4. The page has no heading and no `<title>`. The build log says `No title found`.
5. It is a dynamic route rendered on request (server output).
6. The `build` script doesn't run `llmsGenerator.js`.

With server output, look in `dist/client/`.

## Configuration (`src/config/config.json` → `llms`)

```json
"llms": {
  "generate_llms_txt": true,
  "generate_llms_full_txt": true,
  "generate_individual_md": true,
  "include": [],
  "exclude": []
}
```

- `include` is an allow-list: empty means all pages, otherwise only the matching ones. `exclude` is applied on top.
- Links use `site.base_url`, so it must be the real domain. `site.base_path` is added to them (not in older copies of the script).

Patterns are matched against the built HTML files, so they behave differently from the Next.js templates:

| Pattern | Matches |
| --- | --- |
| `/blog`, `/blog/`, or `/blog/**` | `/blog` and everything below it |
| `/blog/index.html` | Only `/blog` |
| `/blog/post-1` | That post |
| `/index.html` | Only the homepage |
| `/` | Every page |

Don't use `/blog/*`; it matches the `/blog` listing and not the posts. `404` is always skipped.

**With server output, `include` and `exclude` only filter prerendered pages.** An excluded page that is a plain route file (for example `src/pages/account.astro`) is still fetched and listed. Check `llms.txt` when the site has private pages, and filter `missingRoutes` in the script if one shows up.

## Multilingual templates

Only one language is generated: English, or the default language when there is no English. Older copies of the script always use the default language. Use the script from the `multilingual` branch.

## Add it to a template

Copy from the matching branch of [astroplate](https://github.com/zeon-studio/astroplate) (`main` for single-language, `multilingual` for `src/pages/[...lang]/`) instead of writing a new generator:

1. Copy `scripts/llmsGenerator.js`.
2. `pnpm add -D glob node-html-parser turndown`
3. Add the `llms` block above to `src/config/config.json`. Exclude pagination, thank-you, and private pages.
4. In `package.json`, append `&& node scripts/llmsGenerator.js` to `build` (after `astro build`) and add `"generate-llms": "node scripts/llmsGenerator.js"`.
5. Compare what the script reads (`site.base_url`, `site.base_path`, `site.title`, `metadata.meta_description`, the page's `<main>`) with the project. If the project isn't an ES module package (`"type": "module"`), name the file `.mjs`.

The host must run `pnpm build`, not `astro build`, or the files are missing from the deploy.

## Verify

```bash
pnpm build
cat dist/llms.txt
pnpm preview
```

With the preview running, open `/llms.txt`, `/llms-full.txt`, and `/about.md`. Confirm that `llms.txt` lists no private, draft, or pagination pages.

## Common Mistakes / What NOT to do

- **DO NOT** edit files in `dist/`; they are overwritten on the next build. Edit the content or config.
- **DO NOT** put your own `.md` files in `public/`. The generator deletes every `.md` file in the output folder before it writes new ones.
- **DO NOT** run the generator before `astro build`; it reads the build output.
- **DO NOT** leave `site.base_url` on a placeholder; every link in `llms.txt` uses it.
- **DO NOT** treat `exclude` as access control. It only keeps a page out of these files.
