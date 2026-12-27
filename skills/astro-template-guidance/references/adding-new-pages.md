# Adding New Pages

This skill explains how to add new pages utilizing Astro's file-based routing combined with this template's custom Markdown architecture.

> **Multilingual repo?** (see `detect-mode.md`) The paths below are the single-language layout. In a multilingual repo, markdown pages go in `src/content/pages/<contentDir>/` for every language, custom pages go in `src/pages/[...lang]/` with a `getStaticPaths` over `supportedLang`, menu links go in every `src/config/menu.<lang>.json`, and internal links use `slugSelector()`. Follow the recipes in `i18n-guidance.md` instead of the steps below.

## How Routing Works

This project uses **Astro's file-based router** located in `src/pages/`.
There are two main ways to add a page.

### Method 1: Adding a Markdown-Driven Page (Recommended)

If the page is mainly text and images (like an "About" or "Privacy Policy" page):

> [!IMPORTANT]
> **Structure Verification Required:** Because this skill is used across multiple templates, the paths and routing strategies described below are **JUST EXAMPLES**. Folders like `src/content/pages/` or `src/pages/` may be named or structured differently depending on the specific template you are working with. **You MUST ALWAYS verify the actual routing and content structure by exploring `src/pages/` and `src/content/` before adding new pages.**

1. **Create the Content File**: Create a new markdown file in `src/content/pages/` (e.g., `src/content/pages/my-new-page.md`).
2. **Add Frontmatter**:

   ```yaml
   ---
   title: "My New Page"
   meta_title: "SEO Title Here"
   description: "Description of the new page"
   draft: false
   ---
   Your markdown content goes here.
   ```

3. **Using Shortcodes**: Before using any shortcodes or custom components in MDX/markdown, read the available shortcodes in `src/layouts/shortcodes/` so you pass valid component names and props.
4. **How it renders**: `src/pages/[regular].astro` (or a similar catch-all route) loads entries from the `pages` content collection, calls `render(entry)` from `astro:content` (or `entry.render()` in older Astro versions) to get `<Content />`, and wraps it in `Base.astro`.

### Method 2: Adding a Custom Astro Page

If the page requires custom layout structures, heavy data fetching, or multiple distinct React islands:

**Important for AI Agents:** When creating a custom page, you **must analyze existing custom pages** in `src/pages/` to follow the current design system.

- **Do not guess** the layout structure or component usage.
- Examine how existing pages implement page headers, wrappers, and specific UI elements, and mimic their structure.

1. **Create the `.astro` file**: Create a file directly in `src/pages/` (e.g., `src/pages/my-custom-page.astro`).
2. **Structure the Page**: Use the `Base.astro` component to wrap your page so it inherits the header, footer, and SEO.

   ```astro
   ---
   import Base from "@/layouts/Base.astro";
   import PageHeader from "@/partials/PageHeader.astro";

   const title = "My Custom Page";
   ---

   <Base title={title} description="Custom description">
     <PageHeader title={title} />
     <section class="section">
       <div class="container">
         <p>Custom Astro code goes here.</p>
       </div>
     </section>
   </Base>
   ```

3. **Add to Navigation**: To make the page visible in the header, edit `src/config/menu.json` and add an object to the `main` array:

   ```json
   {
     "name": "My Custom Page",
     "url": "/my-custom-page"
   }
   ```

## Common Mistakes / What NOT to do

- **DO NOT** create a `page.tsx` file for routing. Astro uses `.astro` files in `src/pages/` or markdown files rendered via `[regular].astro`.
- **DO NOT** omit `<Base>` on custom `.astro` pages — without it, the page lacks global stylesheets, header, footer, and SEO tags.
- **DO NOT** manually create `.astro` routes in `src/pages/` for slugs already handled by `[regular].astro`. The `.astro` file wins, the Markdown page is silently replaced, and the build only logs a warning.
- **DO NOT** guess the component structure for page headers or layouts. Inspect existing custom `.astro` pages so you use the right top-level layout and section components.
