# llms.txt & Markdown Pages

Hugo templates generate their AI-readable files during the normal Hugo build, with the [`llms-txt` module](https://github.com/gethugothemes/hugo-modules/tree/master/llms-txt). There is no Node script.

| Output | Content |
| --- | --- |
| `/llms.txt` | Index of pages grouped by section |
| `/llms-full.txt` | Content of every page in one file |
| `/about/index.md`, `/blog/post-1/index.md` | One Markdown file next to each page's `index.html` |

> **Verify first:** look for `llms-txt` in `config/_default/module.toml`, the `llms`, `llmsfull`, and `md` entries under `[outputs]` in `hugo.toml`, and `[llms]` in `config/_default/params.toml`. Add whichever is missing.

## Add it to a template

The module needs Hugo 0.147.2 or later (extended). Hugoplate itself may need a newer version; see `min` in `module.toml`.

1. Import the module in `config/_default/module.toml` (see `references/hugo-modules.md`):

   ```toml
   [[imports]]
   path = "github.com/gethugothemes/hugo-modules/llms-txt"
   ```

2. Add the output formats in `hugo.toml`. The module defines `llms`, `llmsfull`, and `md`; you only list them. **Keep every format the site already has** (such as `WebAppManifest` and `SearchIndex`), or those features stop working:

   ```toml
   [outputs]
   home = ["HTML", "RSS", "WebAppManifest", "SearchIndex", "llms", "llmsfull", "md"]
   page = ["HTML", "RSS", "md"]
   section = ["HTML", "RSS", "md"]
   taxonomy = ["HTML", "RSS", "md"]
   term = ["HTML", "RSS", "md"]
   ```

3. Add the settings to `config/_default/params.toml`:

   ```toml
   [llms]
   generate_llms_txt = true
   generate_llms_full_txt = true
   include = []
   exclude = []
   ```

## Generate the `.md` file of a page

There is no separate script. Hugo writes the file together with the page:

```bash
<pm> build
cat public/blog/my-post/index.md
```

In development (`<pm> dev`), open `http://localhost:1313/blog/my-post/index.md`. In a `theme-setup` repo use the `:example` scripts and `exampleSite/public/`.

The file contains the title, date, description, and the **Markdown body** of the content file. Two consequences:

- Text that lives in frontmatter or `data/` files is missing. A homepage built from frontmatter sections gets an almost empty `index.md`, or even `<no value>` when `params.toml` has no top-level `description` (the one under `[metadata]` doesn't count). To fix it, override the module's template with `layouts/index.md` in the project and print the sections there.
- Shortcodes appear as written (`{{< button >}}`), not rendered.

If the file is missing, check that the page isn't a draft and that `[outputs]` lists `md` for its page kind. A page can also set its own `outputs` in frontmatter, which replaces the list; add `md` there.

## Configuration

- `include` is an allow-list: empty means all pages, otherwise only the matching ones. `exclude` removes pages. If the same string is in both, `include` wins.
- Both settings apply to `llms.txt` and `llms-full.txt`. The per-page `.md` files are controlled only by the `md` entries in `[outputs]`: remove `md` from a page kind to stop generating them.
- Links use `baseURL` from `hugo.toml`, so it must be the real domain.

| Pattern | Matches |
| --- | --- |
| `/about/` | Only that page |
| `/blog/*` | Pages directly below `/blog/` |
| `/blog/**` | Every path that starts with `/blog`, so also `/blog-news/` |

Patterns are compared with the page's path, including the trailing slash and any language prefix (`/fr/about/`). Multilingual sites get one `llms.txt` per language.

## Verify

Run the project's build script (see `references/script-usage.md`), then check `public/llms.txt`, `public/llms-full.txt`, and one page's `index.md`. Confirm that the site's search and RSS still work if you changed `[outputs]`.

## Common Mistakes / What NOT to do

- **DO NOT** replace the `[outputs]` lists with the example above. Append to what the project has.
- **DO NOT** define the `llms`, `llmsfull`, or `md` output formats yourself; the module does it.
- **DO NOT** edit files in `public/`; they are build output.
- **DO NOT** expect `exclude` to remove a page's `index.md`; it only affects the two `.txt` files.
