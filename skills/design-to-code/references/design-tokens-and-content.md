# Design Extraction, Minimal Tokens & Content-First Architecture

This guide pairs the design-to-code workflow with the standard **content-first, minimal-token** template architecture.

## 1. Inspecting the Design File

### From Figma (via Figma MCP)

1. Extract node IDs from the Figma URL (`?node-id=123-456`).
2. Call `get_screenshot` + `get_design_context` (or `get_metadata` for large pages to inspect section by section without blowing context).
3. Record:
   - Page list (Home, About, Services/Features, Blog, Post Single, Contact, Legal/Regular pages, 404).
   - Section hierarchy on each page (Header, Hero/Banner, Logos, Features, Showcase, Testimonials, Pricing/FAQ, CTA, Footer).
   - Exact typography (families, weights, desktop/mobile sizes, line-heights).
   - Palette (brand primary, surface/body, border, muted surface, dark surface, body text, heading text, muted text).
   - Radii, shadows, spacing rhythm, and interactive elements (dropdowns, tabs, accordions, theme switch, mobile drawer).
4. Export/save raster photos as `.webp`/`.png` and crisp vector icons/logos as `.svg` into `public/images/`.

### From Live Reference / Mockup (via Browser / Playwright / Chrome DevTools)

1. Open the URL at `1440×900` and `375×812` and capture full-page screenshots.
2. Inspect computed font families, font sizes, palette hex codes, container max-width, and section padding.
3. Never copy proprietary third-party code or text verbatim if creating an original template — convert the visual layout cleanly into the standard template architecture with clean sample content in `src/content/`.

---

## 2. Minimal Variables Rule (`src/config/theme.json`)

**Never create dozens of color or font CSS variables.** Designers often export 40+ Figma tokens (`--blue-50..950`, `--heading-lg-tight`, `--card-bg-hover`). Consolidate them into the lean `theme.json` schema.

### Allowed Color Structure (`src/config/theme.json`)

```json
{
  "colors": {
    "default": {
      "theme_color": {
        "primary": "#121212",
        "body": "#ffffff",
        "border": "#eaeaea",
        "light": "#f6f6f6",
        "dark": "#040404"
      },
      "text_color": {
        "text": "#444444",
        "text_dark": "#040404",
        "text_light": "#717171"
      }
    },
    "darkmode": {
      "theme_color": {
        "primary": "#ffffff",
        "body": "#1c1c1c",
        "border": "#3e3e3e",
        "light": "#222222",
        "dark": "#ffffff"
      },
      "text_color": {
        "text": "#b4afb6",
        "text_dark": "#ffffff",
        "text_light": "#b4afb6"
      }
    }
  },
  "fonts": {
    "font_family": {
      "primary": "Inter:wght@400;500;600",
      "primary_type": "sans-serif",
      "secondary": "Plus+Jakarta+Sans:wght@600;700",
      "secondary_type": "sans-serif"
    },
    "font_size": {
      "base": "16",
      "scale": "1.2"
    }
  }
}
```

### Strict Token Guardrails

- **Colors:** Stick to the 8 semantic slots (`primary`, `body`, `border`, `light`, `dark`, `text`, `text_dark`, `text_light`). Add at most 1–2 extra semantic keys (e.g. `accent` or `secondary`) ONLY if the design unmistakably depends on a second brand color. Omit `darkmode` if the user chose light-only.
- **Fonts:** Maximum **2** font families (`primary` for body/UI, `secondary` for headings). If the design uses a single font family, omit `secondary` and `secondary_type` and set headings to `font-primary`.
- **Type Scale:** Control all heading sizes (`--text-h1`..`--text-h6` and `-sm` mobile variants) via `font_size.base` + `font_size.scale` compiled by `scripts/themeGenerator.{js,mjs}` into `src/styles/generated-theme.css`.
- **Tailwind CSS v4:**
  - `src/styles/main.css` imports `@import "tailwindcss";`, `@custom-variant dark (&:where(.dark, .dark *));`, and `@import "./generated-theme.css";`.
  - **NEVER** edit `src/styles/generated-theme.css` manually.
  - **NEVER** hardcode hex colors inside components (`text-[#121212]`); use `text-primary`, `bg-body`, `border-border`, `text-text-dark`, `dark:bg-darkmode-body`, etc.
  - Only add opacity modifiers (`bg-primary/10`, `border-border/60`) instead of inventing new shade variables.

---

## 3. Mandatory Content-Folder Architecture (`src/content/`)

**ALL editable copy, labels, metrics, testimonials, FAQs, pricing tiers, team members, blog posts, and page content MUST live in `src/content/`.**

### Forbidden Patterns

- ❌ Hardcoding hero headlines, subtitles, feature cards, FAQ arrays, or CTA text inside `.astro`/`.tsx` files.
- ❌ Storing copy in `src/data/*.ts`, `src/constants/*.ts`, or `export const features = [...]`.
- ❌ Duplicating text across `config.json` and markdown files.

### Required Directory Layout

```text
src/
├── config/
│   ├── config.json          # site (title, base_url, logo, favicon), settings, params, metadata, llms
│   ├── menu.json            # main header menu & footer columns
│   ├── social.json          # social URLs
│   └── theme.json           # minimal colors + fonts
├── content/
│   ├── homepage/-index.md   # singleton: hero/banner, features, sections frontmatter
│   ├── about/-index.md      # singleton: about page frontmatter + markdown body
│   ├── contact/-index.md    # singleton: contact page frontmatter
│   ├── sections/            # reusable section files (call-to-action.md, testimonial.md, faq.md)
│   ├── pages/               # regular static pages (privacy-policy.md, terms.md, elements.mdx)
│   ├── blog/                # collection: -index.md + post-*.md
│   └── authors/             # collection: -index.md + author-*.md
└── layouts/
    ├── Base.astro           # (Astro) root HTML shell, SEO, Fonts API, Header, Footer
    ├── components/          # atomic UI components (BlogCard, Logo, ThemeSwitcher, Social)
    ├── partials/            # section & layout partials (Header, Footer, PageHeader, CallToAction)
    └── shortcodes/          # MDX shortcodes (Button, Accordion, Notice, Tabs, Video)
```

### Framework Implementation Details

#### Option A: Astro (`astro-template-guidance` conventions)

- **Content Collections (`src/content.config.ts`):**
  - Import `defineCollection` from `astro:content`, `glob` from `astro/loaders`, and `z` from `astro/zod` (Astro 6/7).
  - Use `z.coerce.date().optional()` for dates and factory functions `default(() => ["others"])` for array defaults.
  - Define explicit schemas for every folder in `src/content/` (`homepage`, `about`, `contact`, `blog`, `authors`, `pages`, `ctaSection`, etc.) so `astro build` catches any frontmatter mismatch.
  - Use `src/lib/contentParser.astro` (`getSinglePage` excluding `-index.md` via `!id.startsWith("-")` and drafts; `getListPage(collection, "-index")`), and render markdown bodies via `render(entry)` from `astro:content`.
- **Images (Sitepins-friendly):** Prefer storing images in `public/images/` referenced as `/images/...` and rendering via `src/layouts/components/ImageMod.astro` (`import.meta.glob("/public/images/...")` + `astro:assets` `<Image />` with `sharp()`), OR if using `image()` Zod schemas with `src/assets/images/`, set `.sitepins/config.json` `"media": "src/assets/images"`.
- **Fonts:** Use Astro's built-in `fonts` config in `astro.config.mjs` (parsed from `src/config/theme.json`) and `<Font cssVariable={cssVar} preload />` in `Base.astro`.
- **Interactivity:** Keep pages `.astro` (0 KB JS) by default. Use React `.tsx` islands only for interactive controls (`SearchModal`, `ThemeSwitcher`, complex forms/carousels) with `client:idle` or `client:visible` (avoid `client:load` unless needed immediately on first paint; use `client:only="react"` for client-only browser state like localStorage banners).
- **Scripts:** Include `scripts/themeGenerator.js`, `scripts/jsonGenerator.js`, and `scripts/llmsGenerator.js` wired into `package.json` `dev` and `build`. See [boilerplate-blueprint.md](./boilerplate-blueprint.md).

#### Option B: Next.js (`nextjs-template-guidance` conventions)

- **App Router (`src/app/`):** Strictly use `src/app/` (never `pages/`). Use `[regular]/page.tsx` for markdown pages in `src/content/pages/`.
- **Content Parser (`src/lib/contentParser.ts`):** Parse `src/content/` YAML frontmatter + Markdown/MDX via `gray-matter` and `next-mdx-remote` (or `marked`), filtering `draft: true` in production.
- **Metadata:** Use ONE metadata strategy consistently across routes — either Next.js `generateMetadata` / `export const metadata` OR `<SeoMeta />`, never both on the same route (prevents duplicate `<title>` / `<meta>` tags).
- **Fonts:** Load Google Fonts cleanly via `next/font/google` matching `theme.json` or CSS font variables with `display: "swap"`.
- **Server vs Client Components:** Keep `page.tsx`, sections, and cards as Server Components; put `"use client"` only on tiny interactive leaf components (`ThemeSwitcher`, mobile menu toggle if stateful, search modal).
- **Static Export Readiness:** If deploying to **GitHub Pages** or **Cloudflare Static Assets**, configure `output: "export"` and `images: { unoptimized: true }` (or custom loader) in `next.config.*` so `next build` produces static `./out`.
- **Scripts:** Include `scripts/themeGenerator.mjs`, `scripts/jsonGenerator.mjs`, `scripts/llmsGenerator.mjs` wired into `package.json`.

## 4. Centralize Global Chrome in `src/config/`

- **Header & Footer links:** Always read from `src/config/menu.json` — never hardcode nav links in `Header` or `Footer`.
- **Site branding & toggles:** Logo (`logo`, `logo_darkmode`, `logo_width`, `logo_height`, `logo_text`), favicon, `base_url`, `sticky_header`, `theme_switcher`, `search`, `navigation_button`, `copyright`, and SEO fallback `metadata` live in `src/config/config.json`.
- **Social links:** Live in `src/config/social.json` (`{ "main": [{ "name", "icon", "link" }] }` per [boilerplate-blueprint.md](./boilerplate-blueprint.md)).
