# Adding New Pages

This skill explains how to add new pages utilizing the Next.js App Router paradigm combined with this template's custom Markdown architecture.

> **Multilingual repo?** (see `references/detect-mode.md`) The paths below are the single-language layout. In a multilingual repo, markdown pages go in `src/content/<locale>/pages/` for every locale, code pages go in `src/app/[locale]/<slug>/page.tsx` and must call `setRequestLocale(params.locale)` first, and menu links go in every `src/config/menu.<locale>.json`. Follow the recipes in `references/website/i18n-guidance.md` instead of the steps below.

## How Routing Works

This project uses the Next.js **App Router** (`src/app/`).
There are two main ways to add a page, depending on whether the content is static/dynamic code or markdown-driven.

### Method 1: Adding a Markdown-Driven Page (Recommended)

If the page is mainly text and images (like an "About" or "Privacy Policy" page):

> [!IMPORTANT]
> **Structure Verification Required:** Because this skill is used across multiple templates, the paths and routing strategies described below are **JUST EXAMPLES**. Folders like `src/content/pages/` or `src/app/[regular]/` may be named or structured differently depending on the specific template you are working with. **You MUST ALWAYS verify the actual routing and content structure by exploring `src/app/` and `src/content/` before adding new pages.**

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

3. **Using Shortcodes**: Before using any shortcodes or custom components in your markdown, you **must** read and review the available shortcodes in the `src/layouts/shortcodes` directory to avoid MDX errors.
4. **How it renders**: `src/app/[regular]/page.tsx` builds one route per file in `src/content/pages/` (`getSinglePage("pages")` in `generateStaticParams`), matches the slug (e.g., `/my-new-page`), and renders the body with `MDXContent` (`next-mdx-remote`) under a `PageHeader`.

### Method 2: Adding a Code-Driven Page (App Router)

If the page requires custom React components, complex layouts, or API data fetching:

1. **Create the Route Directory**: Create a folder in `src/app/` (e.g., `src/app/my-custom-page/`).
2. **Create the `page.tsx` file** (check existing pages in `src/app/` to see whether the template sets SEO via `<SeoMeta />` or Next.js `export const metadata` / `generateMetadata` — use one mechanism consistently so tags are not duplicated):

   ```tsx
   import SeoMeta from "@/partials/SeoMeta";

   export default function MyCustomPage() {
     return (
       <>
         <SeoMeta title="My Custom Page" description="Custom description" />
         <section className="section">
           <div className="container">
             <h1 className="text-h2">My Custom Page</h1>
             <p>Custom React code goes here.</p>
           </div>
         </section>
       </>
     );
   }
   ```

3. **Add to Navigation**: To make the page visible in the header, edit `src/config/menu.json` and add an object to the `main` array:

   ```json
   {
     "name": "My Custom Page",
     "url": "/my-custom-page"
   }
   ```

## Common Mistakes / What NOT to do

- **DO NOT** create a `pages/` directory at the root. This project strictly uses the `app/` router.
- **DO NOT** omit SEO metadata on code-driven pages — follow the template's existing pattern (`<SeoMeta />` or Next.js `metadata`/`generateMetadata`, not both on the same page).
- **DO NOT** manually create routes in `src/app/` for markdown files that are already handled by the `[regular]` catch-all route, as this will cause route conflicts.
- **DO NOT** guess the component structure for layouts. Always verify how existing custom pages implement them to ensure you are using the correct top-level components (rather than incorrectly using sub-components).
- **DO NOT** use shortcodes in markdown without first reading the components in `src/layouts/shortcodes`. This helps avoid MDX rendering errors caused by using non-existent or incorrectly formatted shortcodes.
