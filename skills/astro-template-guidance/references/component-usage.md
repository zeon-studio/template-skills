# Component Usage

This skill explains how the UI component architecture is structured in this Astro template.

> **Multilingual repo?** (see `detect-mode.md`) Components read the language with `getLangFromUrl(Astro.url)`, load strings and menus with `getTranslations(lang)`, and build links with `slugSelector(path, lang)`. React islands receive `lang` as a prop. See `i18n-guidance.md` section 6.

## Component Architecture

Components are grouped into four folders within `src/layouts/` (aliases from `tsconfig.json` in brackets):

1. **`src/layouts/components/`** (`@/components/*`): Smaller, reusable `.astro` UI elements.
2. **`src/layouts/partials/`** (`@/partials/*`): Larger page sections or layout wrappers.
3. **`src/layouts/helpers/`** (`@/helpers/*`): React (`.tsx`) islands such as `SearchModal`, `Announcement`, `Disqus`.
4. **`src/layouts/shortcodes/`** (`@/shortcodes/*`): MDX shortcodes (`Button`, `Accordion`, `Notice`, `Tabs`, `Video`, `Youtube`), auto-imported in `astro.config.mjs`. A new shortcode must be added to the `AutoImport` list there, or MDX files have to import it.

> [!IMPORTANT]
> **Component Verification Required:** Because this skill is used across multiple templates, the components listed below are **JUST EXAMPLES**. Components may be missing, renamed, or structured differently depending on the specific template you are working with. **You MUST ALWAYS verify component existence and read their actual implementation by checking `src/layouts/components/` and `src/layouts/partials/` before attempting to use or modify them.**

## Example Components (Verify Before Use)

Common examples often found here include:

- `src/layouts/Base.astro` (the root HTML layout, including all SEO meta tags)
- `partials/Header.astro`, `partials/Footer.astro`, `partials/PageHeader.astro`
- `components/BlogCard.astro`, `components/ImageMod.astro`, `components/ThemeSwitcher.astro`
- `helpers/SearchModal.tsx`, `helpers/Announcement.tsx`

## Astro vs. React Components (Islands Architecture)

This template heavily uses the **Astro Islands** architecture via `@astrojs/react`. You will encounter both `.astro` and `.tsx` files.

### `.astro` Components

- Used for static HTML rendering, layout wrappers, and data fetching.
- They execute entirely on the server.
- Example: `src/layouts/Base.astro` or `src/layouts/partials/Header.astro`.

### `.tsx` (React) Components

- Used for interactive UI elements that require state or client-side JavaScript (e.g., a search modal, a theme switcher, or an accordion).
- To make a React component interactive on the client, it must be hydrated using an Astro client directive like `client:load` or `client:idle`.
- Example Usage in an `.astro` file:

  ```astro
  ---
  import SearchModal from "@/helpers/SearchModal";
  ---

  <SearchModal client:only="react" />
  ```

  Astroplate's `Base.astro` uses `client:only="react"` for browser-only islands (`SearchModal`, `Announcement`). Use `client:load`, `client:idle`, or `client:visible` for islands that should also render on the server.

## Modifying Components

When extending components:

- **Styling**: Components generally use Tailwind utility classes directly.
- **Data Fetching**: Data fetching (through `getSinglePage` / `getListPage` from `src/lib/contentParser.astro`, which wrap `getCollection`) happens inside `.astro` files. The data is then passed as props down to React or nested Astro components.

## Common Mistakes / What NOT to do

- **DO NOT** assume a component exists just because it is listed in this document. Always verify its existence in the codebase before using it.
- **DO NOT** use React hooks (`useState`, `useEffect`) inside an `.astro` file. They are purely server-side. Move interactive logic into a `.tsx` file.
- **DO NOT** forget to add a `client:*` directive (like `client:load`) when rendering an interactive React component inside an `.astro` file. If omitted, the component will render as static HTML and its interactive features won't work.
