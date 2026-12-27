# llms.txt & Markdown Pages

`llms.txt` (index of pages), `llms-full.txt` (all content in one file), and one `.md` file per page give AI agents a readable copy of the site.

> **TanStack Start templates don't ship a generator.** First check `scripts/`, `package.json`, and `src/config/config.json` for `llms`; if the repo has one, follow it. Otherwise build it as described here, and tell the user that it is new code for this template.

## Pick the approach

**The template prerenders its pages** (the build writes `.html` files): convert the built HTML. Start from `scripts/llmsGenerator.js` in [astroplate](https://github.com/zeon-studio/astroplate), which reads HTML from an output folder and writes the files next to it.

1. Copy the script and run `<pm> add -D glob node-html-parser turndown` (`<pm> install -D` for npm).
2. Point `distFolder` at the folder the host serves as static files. Find it by running a build; it depends on the bundler and deploy target.
3. Remove the Astro-only parts: reading `astro.config`, route discovery in `src/pages`, and the temporary Astro server.
4. Add the `llms` block to `src/config/config.json`:

   ```json
   "llms": {
     "generate_llms_txt": true,
     "generate_llms_full_txt": true,
     "generate_individual_md": true,
     "include": [],
     "exclude": []
   }
   ```

5. Append the script to `build`, after the bundler, and add a `generate-llms` script.

**Pages are rendered on request:** there is no HTML to convert. Generate the files from the markdown in `src/content/` instead, using the template's own content helpers, or serve them from server routes that return `text/markdown` and `text/plain`. Check the installed TanStack Start version's docs for the server route API before writing one.

## Generate the `.md` file of a page

Once the generator exists, run `<pm> build` after adding or changing a page. A `generate-llms` script only converts the last build, so it doesn't see new content on its own. Then open the page's address with `.md` at the end.

## Rules

- Skip drafts, private pages, and anything behind a login. Add new private routes to `exclude`.
- Build links from `site.base_url`.
- Gitignore generated files if they are written outside the build folder.

## Verify

Run a build, start the built server, and open `/llms.txt`, `/llms-full.txt`, and one page's `.md` URL. Confirm that no private or draft page is listed.
