# Responsive Verification & Google PageSpeed 100 Playbook

Never mark a template complete from code inspection alone. Build it, inspect it live across all 4 viewport tiers in a browser, and audit PageSpeed/Lighthouse scores until every category is **95–100** (target **100**).

## 1. Four-Tier Responsive Design Matrix

Every page and section MUST adapt cleanly across all four screen classes:

| Tier | Test Viewport | Tailwind Breakpoints | Layout & UX Requirements |
| --- | --- | --- | --- |
| **Phone** | `375 × 812` (also check `320px` narrow) | Base (default, `< 640px`) | Single-column stacks, collapsible mobile menu, `min-h-[44px] min-w-[44px]` touch targets, readable `15px–16px` body text, zero horizontal scroll (`scrollWidth <= innerWidth`) |
| **Tablet** | `768 × 1024` | `sm:` (`640px`), `md:` (`768px`) | 2-column feature/blog/card grids, balanced padding (`py-16`), comfortable header/CTA alignment without squishing |
| **Small Laptop** | `1280 × 800` & `1024 × 768` | `lg:` (`1024px`), `xl:` (`1280px`) | Full desktop navbar without link wrapping or collision, split hero layouts, `60ch–72ch` prose line length |
| **Very Large Desktop** | `1920 × 1080` (check `2560px` ultrawide) | `2xl:` (`1536px`) | Centered bounded content container (`container mx-auto max-w-[1320px] px-4`), backgrounds can bleed full-width while inner content stays aligned and proportional |

### Responsive CSS Guardrails

- Use Tailwind CSS v4 utilities (`grid-cols-1 md:grid-cols-2 lg:grid-cols-3`, `text-h1-sm md:text-h1`).
- Keep `html { @apply text-base-sm md:text-base; }` and `overflow-x-clip` on `body` only as safety — always fix the root element causing overflow rather than hiding clipped content.
- Include `TwSizeIndicator` during development (only renders when `NODE_ENV === "development"`).

---

## 2. Live Browser QA (Playwright / Chrome DevTools / Default Browser)

Start the production preview (or dev server):

- Astro: `pnpm build && pnpm preview` (typically `http://localhost:4321`)
- Next.js: `pnpm build && pnpm preview` for a website, `pnpm build && pnpm start` for a web app (or `pnpm dlx serve out` for static export, typically `http://localhost:3000`)

Run these checks at **`375×812`**, **`768×1024`**, **`1280×800`**, and **`1920×1080`**:

1. **Visual comparison:** Take screenshots of each route and compare side-by-side against the Figma/design screenshots (spacing, hierarchy, alignment, typography, contrast, dark mode if enabled).
2. **Overflow check (evaluate in browser):**

   ```js
   document.documentElement.scrollWidth <= window.innerWidth
   ```

   Must be `true` on every viewport.
3. **Asset & image integrity:**
   - Every visible `<img>` has `complete && naturalWidth > 0`.
   - Zero 404s or failed network requests in Console/Network.
   - Zero uncaught JS console errors or React hydration warnings.
4. **Interactive flows:**
   - Open and close mobile navigation drawer/toggle on Phone (`375px`).
   - Toggle dark/light theme switcher (if enabled) and verify contrast in both modes.
   - Test dropdowns, tabs, accordions, search modal, and contact form validation.

---

## 3. Google PageSpeed / Lighthouse 100 Checklist

Target **100** (minimum **95+**) on **Performance, Accessibility, Best Practices, and SEO** for both **Mobile** and **Desktop**.

### Performance (Target: 100)

- **LCP image:** Use `loading="eager"` + `fetchpriority="high"` (Astro `<Image />` or optimized `<picture>`/`webp`) on the above-the-fold hero image. Never lazy-load the LCP image.
- **Below-the-fold images:** Set `loading="lazy"` + `decoding="async"` and explicit `width` & `height` attributes on every `<img>` to prevent CLS (`CLS = 0`).
- **Fonts:** Preload only the 1–2 families from `theme.json` (`<Font preload />` in Astro, `next/font/google` in Next.js) with `font-display: swap`. Avoid loading unused weights.
- **JavaScript budget:**
  - Astro: Keep non-interactive sections pure `.astro`. Hydrate interactive islands with `client:idle` or `client:visible` instead of `client:load`.
  - Next.js: Keep heavy markup in Server Components; avoid shipping large animation/icon libraries to client bundles.
- **Third-party scripts:** Disable GTM/Disqus unless explicitly enabled in `config.json`.

### Accessibility (Target: 100)

- `<html lang="en">` (or site locale) and descriptive `<title>`.
- Landmarks: `<header>`, `<nav aria-label="...">`, `<main id="main-content">`, `<footer>` (plus a skip-to-content link).
- Heading hierarchy: Exactly one `<h1>` per page, strictly sequential (`h1` → `h2` → `h3`, never skip levels).
- Contrast: >= **4.5:1** for body text, >= **3:1** for large text/icons/UI borders in both light and dark modes.
- Controls: Every icon-only button (`menu`, `search`, `theme toggle`, `close`) has an `aria-label`; every form input has a `<label>`; every `<img>` has meaningful `alt` (or `alt=""` if decorative).
- Touch targets >= 44×44px on mobile.

### Best Practices (Target: 100)

- Zero console errors, zero deprecation warnings, zero mixed-content HTTP URLs.
- External links with `target="_blank"` include `rel="noopener noreferrer"`.
- Valid image aspect ratios (rendered size matches intrinsic aspect ratio).

### SEO (Target: 100)

- Unique `<title>` and `<meta name="description">` on every page (via `Base.astro` / `SeoMeta`).
- Canonical URL (`<link rel="canonical" ...>`), Open Graph (`og:title`, `og:description`, `og:image`), and Twitter cards.
- Crawlable `<a href="...">` links (never `<div onClick>` for navigation).
- `public/robots.txt` and `sitemap-index.xml` / `sitemap.xml` generated at build time.
- Working `404` page (`src/pages/404.astro` or `src/app/not-found.tsx`).

---

## 4. Running the Audit

### Option A: Chrome DevTools MCP

Use `lighthouse_audit` against the running preview server URL (`http://localhost:4321` or `:3000`) for both mobile and desktop presets.

### Option B: Lighthouse CLI

Serve the production build and run Lighthouse in headless Chrome:

```bash
# Mobile audit (default preset)
pnpm dlx lighthouse http://localhost:4321 --output=json --output=html --output-path=./.lighthouse-mobile --chrome-flags="--headless=new --no-sandbox" --quiet

# Desktop audit
pnpm dlx lighthouse http://localhost:4321 --preset=desktop --output=json --output=html --output-path=./.lighthouse-desktop --chrome-flags="--headless=new --no-sandbox" --quiet
```

Extract scores directly from `.lighthouse-*.report.json` (`categories.performance.score * 100`, etc.). Fix any failing audit, rebuild, re-run, and **delete temporary `.lighthouse-*` report files before committing** to Git.

If deployed to a public URL, you can also verify live via PageSpeed Insights (`https://pagespeed.web.dev/analysis?url=<LIVE_URL>`).
