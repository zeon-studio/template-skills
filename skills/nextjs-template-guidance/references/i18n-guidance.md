# Multilingual (i18n) Guidance

The multilingual structure used by Nextplate's `multilingual` branch and Themefisher multilingual Next.js themes, built on **`next-intl`**. **Only use this file when `references/detect-mode.md` says the repo is multilingual**, or when the user explicitly asks to add multi-language support. In a multilingual repo, the rules here override the single-language examples in the other references.

> [!IMPORTANT]
> Verify every path below against the target repo before editing. Locale codes, collection names, and helper names vary between templates. Check the installed `next-intl` major in `package.json` before using its APIs.

## 1. Files Involved

| Purpose | Path |
| --- | --- |
| Locale settings | `src/config/config.json` → `internationalization` |
| Routing definition | `src/i18n/routing.ts` (`defineRouting` + `createNavigation`) |
| Message loading | `src/i18n/request.ts` (`getRequestConfig`) |
| UI strings (one per locale) | `src/i18n/<locale>.json` |
| Locale middleware | `src/proxy.ts` (Next.js 16 `proxy`; older templates use `src/middleware.ts`) |
| Plugin | `next.config.mjs` wrapped with `createNextIntlPlugin("./src/i18n/request.ts")` |
| Menus (one per locale) | `src/config/menu.<locale>.json` (no `menu.json`), loaded by `src/lib/getLocaleMenu.ts` |
| Routes | `src/app/[locale]/**` (the root layout is `src/app/[locale]/layout.tsx`) |
| Content | `src/content/<locale>/<collection>/` |
| Content helpers | `src/lib/contentParser.ts`, `src/lib/taxonomyParser.ts` |
| RTL | `src/lib/utils/checkRTL.ts` (server `getDir()`), `src/lib/utils/checkRTLClient.ts` (client `useDirClient()`) |
| Language switcher | `src/layouts/components/LanguageSwitcher.tsx` |
| Search index | `scripts/jsonGenerator.mjs` (loops every locale) |
| Sitepins schemas | `.sitepins/schema/<locale>/<collection>.json`; `.sitepins/config.json` → `configs` includes `src/i18n` |

## 2. Locale Configuration

`src/config/config.json`:

```json
"internationalization": {
  "defaultLocale": "en",
  "locales": [
    { "name": "Arabic", "flag": "/images/ar.svg", "value": "ar" },
    { "name": "English", "flag": "/images/uk.svg", "value": "en" },
    { "name": "French", "flag": "/images/fr.svg", "value": "fr" }
  ],
  "enablePageLocaleFallback": true,
  "enableRTL": true
}
```

- `value` is the locale code used in URLs, content folders, and `menu.<value>.json` / `i18n/<value>.json` filenames.
- `enablePageLocaleFallback` — `getListPage` falls back to the default locale's file when a translation is missing.
- `enableRTL` — locales in the RTL list (`ar`, `he`, `fa`, `ur`, ...) render with `dir="rtl"`.

`src/i18n/routing.ts` builds the routing from this config with `localePrefix: "as-needed"`: the default locale has no prefix (`/about`), other locales are prefixed (`/fr/about`). It also exports locale-aware `Link`, `redirect`, `usePathname`, `useRouter`, and `getPathname`.

## 3. Content Structure

One folder per locale at the top of `src/content/`, each mirroring the same collections and **same filenames**:

```text
src/content/
├── en/
│   ├── homepage/_index.md
│   ├── about/_index.md
│   ├── contact/_index.md
│   ├── blog/{_index.md, post-1.md, ...}
│   ├── authors/{_index.md, john-doe.md, ...}
│   ├── pages/{privacy-policy.md, elements.md}
│   └── sections/{call-to-action.md, testimonial.md}
├── fr/ ...
└── ar/ ...
```

Index files use the `_index.md` prefix; `getSinglePage` skips `_`-prefixed files. The slug comes from the filename (or a `url` frontmatter value), so never translate filenames.

## 4. Content Helpers (multilingual signatures)

Both helpers are `async` and read the current locale from `next-intl` (`getLocale()`), so the page must call `setRequestLocale` first.

```ts
// single file, path relative to the locale folder; falls back to defaultLocale if enabled
const about = await getListPage("about/_index.md");
const cta = await getListPage("sections/call-to-action.md");

// all entries in a folder for the current locale (skips _index, drafts, future dates)
const posts = await getSinglePage("blog");

// inside generateStaticParams there is no request locale: pass true to read the default locale
const allPosts = await getSinglePage("blog", true);

// taxonomies: folder first; third argument true = default locale (for generateStaticParams)
const categories = await getTaxonomy("blog", "categories");
```

In the single-language branch these helpers are synchronous and take paths relative to `src/content/` directly; do not mix the two forms.

## 5. Routing and Pages

All routes live under `src/app/[locale]/`. `src/app/[locale]/layout.tsx` is the root layout: it validates the locale with `routing.locales`, loads the menu with `getLocaleMenu(locale)`, sets `<html lang={locale} dir={dir}>`, wraps the app in `NextIntlClientProvider`, passes `currentLocaleMenu` to `Header` and `Footer`, and exports `generateStaticParams` returning every locale. There is no `src/app/layout.tsx`; 404 is `src/app/[locale]/not-found.tsx`.

**Every page** awaits `params` and calls `setRequestLocale` before any helper or translation call:

```tsx
import { getListPage } from "@/lib/contentParser";
import SeoMeta from "@/partials/SeoMeta";
import { PageParams } from "@/types";
import { setRequestLocale } from "next-intl/server";

export default async function About(props: { params: Promise<PageParams> }) {
  const params = await props.params;
  setRequestLocale(params.locale as string);

  const { frontmatter, content } = await getListPage("about/_index.md");
  // ...
  return <SeoMeta title={frontmatter.title} />;
}
```

**Dynamic routes** (`[locale]/blog/[single]/page.tsx`): set `export const dynamicParams = false;`, generate slugs from the default locale (`getSinglePage(blog_folder, true)`), and return `notFound()` when the current locale has no matching entry. The `[locale]` segment is supplied by the parent layout's `generateStaticParams`.

## 6. Translations, Menus, and Links

- **Server Components:** `const t = await getTranslations();` from `next-intl/server`, then `t("read_more")`.
- **Client Components:** `const t = useTranslations();` from `next-intl`; `useLocale()` for the active locale.
- Keys live in **every** `src/i18n/<locale>.json`. Config values that are shown to users can hold a key instead of text (for example `navigation_button.label: "i18n_get_started"`, rendered with `t(...)`).
- **Menus:** never import a menu JSON in a component. The layout passes `currentLocaleMenu` (`main`, `footer`) down as a prop. Menu URLs stay unprefixed (`/about`).
- **Links:** the shipped components use `next/link` with unprefixed hrefs and rely on the locale proxy. For new internal links prefer `Link` (and `useRouter`/`usePathname`) from `@/i18n/routing`, which keep the active locale, as `LanguageSwitcher.tsx` does with `router.replace(pathname, { locale })`. Follow whichever pattern the surrounding file already uses.
- **RTL:** use Tailwind `ltr:`/`rtl:` variants for direction-sensitive spacing and alignment (`ltr:mr-2 rtl:ml-2`, `ltr:text-left rtl:text-right`) instead of a fixed `mr-*`/`ml-*`.
- **Search:** `jsonGenerator.mjs` writes entries from every locale with a `locale` field; `SearchResult.tsx` filters by `useLocale()`.

## 7. Recipes

### Add a markdown page

1. Create `src/content/<locale>/pages/<slug>.md` for **every** locale (same filename).
2. `src/app/[locale]/[regular]/page.tsx` renders it; no route file is needed.
3. Add the link to **every** `src/config/menu.<locale>.json`.

### Add a custom page

1. Create `src/app/[locale]/<slug>/page.tsx` using the pattern in section 5 (`setRequestLocale` first).
2. Put its copy in `src/content/<locale>/<slug>/_index.md` for every locale and load it with `getListPage("<slug>/_index.md")`, or put short UI labels in every `src/i18n/<locale>.json`.
3. Add the link to every `menu.<locale>.json`.

### Add a UI string

Add the key to **every** `src/i18n/<locale>.json`, then use `t("key")`. Never hardcode user-facing text in pages or components.

### Add a locale

1. Add `{ "name", "flag", "value" }` to `internationalization.locales` in `config.json`, and add the flag image under `public/images/` if the switcher shows flags.
2. Copy `src/i18n/en.json` → `src/i18n/<code>.json` and translate the values (keep keys).
3. Copy `src/config/menu.en.json` → `menu.<code>.json` and translate the `name` values only (keep `url`s).
4. Copy `src/content/en/` → `src/content/<code>/` and translate frontmatter and body (keep filenames).
5. For a right-to-left language, confirm the code is in the list in `checkRTL.ts` and `checkRTLClient.ts` and that `enableRTL` is `true`.
6. Add Sitepins schemas for growing collections: `.sitepins/schema/<code>/<collection>.json`, with `file` pointing at a real file under `src/content/<code>/`.
7. Run `pnpm build` and open `/<code>` to verify.

## 8. Adding i18n to a Single-Language Project

Only when the user explicitly asks. Convert to exactly this structure; do not invent another i18n setup. The template's `multilingual` branch is the reference implementation for every file below.

1. `pnpm add next-intl` (never hand-write the version).
2. Add `internationalization` to `config.json` (section 2).
3. Create `src/i18n/routing.ts`, `src/i18n/request.ts`, `src/proxy.ts` (or `src/middleware.ts` on Next.js < 16), and wrap `next.config.*` with `createNextIntlPlugin("./src/i18n/request.ts")`.
4. Move every route from `src/app/` into `src/app/[locale]/`; merge `src/app/layout.tsx` into `src/app/[locale]/layout.tsx` (section 5) and move `not-found.tsx` too.
5. Add `setRequestLocale(params.locale)` to every page.
6. Move content into `src/content/<locale>/<collection>/` and switch `contentParser.ts` / `taxonomyParser.ts` to the locale-aware versions (section 4).
7. Rename `menu.json` → `menu.<default>.json`, add `src/lib/getLocaleMenu.ts`, and pass `currentLocaleMenu` from the layout to `Header`/`Footer`.
8. Move every hardcoded UI string into `src/i18n/<locale>.json` and use `t()`.
9. Add `LanguageSwitcher.tsx`, the RTL helpers, the per-locale `jsonGenerator.mjs` loop, and per-locale Sitepins schemas.
10. Run `pnpm build` and check every locale.

## Common Mistakes / What NOT to do

- **DO NOT** apply anything in this file to a single-language repo unless the user asked to convert it.
- **DO NOT** create `src/app/layout.tsx`, `src/app/page.tsx`, or any route outside `src/app/[locale]/`.
- **DO NOT** forget `setRequestLocale(params.locale)` at the top of a page; static rendering breaks and helpers read the wrong locale.
- **DO NOT** call `getSinglePage(folder)` (current locale) inside `generateStaticParams`; pass `true` for the default locale.
- **DO NOT** create `src/config/menu.json` or flat `src/content/<collection>/` files in a multilingual repo.
- **DO NOT** add a string, menu item, or content file to one locale only. Update every locale, or ask the user for the translations.
- **DO NOT** use `useTranslations` in Server Components or `getTranslations` in Client Components.
