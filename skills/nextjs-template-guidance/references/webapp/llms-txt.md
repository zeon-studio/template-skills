# llms.txt & Markdown Pages (Web App)

> For web apps built from Authplate. For websites, use the files directly in `references/`.

`pnpm build` converts the **public** pages to Markdown for AI agents:

| Output | Content |
| --- | --- |
| `/llms.txt` | Index of pages with title, link, and description |
| `/llms-full.txt` | Content of every page in one file |
| `/about.md`, `/blog/post-1.md` | One Markdown file per page |

Pages also return their Markdown version when a client requests them with `Accept: text/markdown`.

## How it works

1. `scripts/llmsGenerator.mjs` runs after `next build`. `pnpm generate-llms` reruns only the generator and needs an existing `.next` build.
2. Prerendered pages are read from `.next/server/app`. Other pages are fetched from the built server without a session and without following redirects, so a page that redirects to `/signin` is skipped.
3. Files go to `public/` and are gitignored. `.json/llms-manifest.json` records them, so files of deleted pages are removed on the next run.
4. `next.config.ts` rewrites `Accept: text/markdown` requests to the `.md` file.

## Generate the `.md` file of a page

There is no command for a single page; the generator always writes all of them. After you add or change a page:

```bash
pnpm build
```

The build runs the generator at the end. Check the result (`/blog/my-post` as the example):

```bash
cat public/blog/my-post.md
```

`pnpm generate-llms` alone is enough only when you changed the `llms` settings or the generator. It reads the last build, so it doesn't see new content.

If the file is missing, check in this order:

1. The page is a draft or has a future date.
2. A pattern in `llms.exclude` matches it.
3. `llms.generate_individual_md` is `false`.
4. The page requires a login. This is intended; private pages must not get a `.md` file.
5. It is a dynamic route without `generateStaticParams`.

## Configuration (`src/config/config.json` → `llms`)

```json
"llms": {
  "generate_llms_txt": true,
  "generate_llms_full_txt": true,
  "generate_individual_md": true,
  "exclude": ["/", "/signin", "/signup", "/forgot-password", "/dashboard", "/blog/page"]
}
```

- A path in `exclude` covers the page **and everything below it**. `/` covers only the homepage.
- There are no wildcards and no `include`. Websites (Nextplate) use other rules in `references/llms-txt.md`, so don't copy patterns between the two.
- `/` is excluded because the homepage requires a login. Remove it once the homepage is public.
- **Add every new private or auth route.** `/dashboard` already covers the dashboard pages.
- `generate_individual_md` controls both the `.md` files and the `Accept: text/markdown` rewrites.
- Links use `site.base_url`, so it must be the real domain.

The exclude rule exists twice, in `isExcluded` (`scripts/llmsGenerator.mjs`) and in `next.config.ts`. Change both together.

## Add it to an older Authplate project

Copy from [authplate](https://github.com/zeon-studio/authplate):

1. `scripts/llmsGenerator.mjs` and `tests/services/llms.service.test.ts`.
2. `pnpm add -D node-html-parser turndown`
3. The `llms` block in `config.json`, with the project's own private routes in `exclude`.
4. In `package.json`, append `&& node scripts/llmsGenerator.mjs` to `build` and add `"generate-llms": "node scripts/llmsGenerator.mjs"`.
5. The markdown `rewrites()` and `headers()` from `next.config.ts`. Keep `output: "standalone"`; the generator uses the standalone server.
6. In `.gitignore`: the generated `llms` files listed in authplate's `.gitignore`.

## Verify

```bash
pnpm build
cat public/llms.txt
pnpm start
```

With the server running:

```bash
curl -i -H "Accept: text/markdown" http://localhost:3000/about
```

Expect `content-type: text/markdown`. Without the header the page must still be HTML. **Read `llms.txt` and confirm that no private page is listed.**

## Common Mistakes / What NOT to do

- **DO NOT** edit or commit the generated files in `public/`.
- **DO NOT** treat `exclude` as access control. Protect pages with `getServerAuth()`.
