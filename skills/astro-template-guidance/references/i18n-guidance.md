# Multilingual (i18n) Guidance

The multilingual structure used by Astroplate's `multilingual` branch and Themefisher multilingual Astro themes. **Only use this file when `references/detect-mode.md` says the repo is multilingual**, or when the user explicitly asks to add multi-language support. In a multilingual repo, the rules here override the single-language examples in the other references.

> [!IMPORTANT]
> Verify every path below against the target repo before editing. Language codes, `contentDir` names, and collection names vary between templates.

## 1. Files Involved

| Purpose | Path |
| --- | --- |
| Language list | `src/config/language.json` |
| i18n settings | `src/config/config.json` → `settings.default_language`, `settings.disable_languages`, `settings.default_language_in_subdir` |
| Menus (one per language) | `src/config/menu.<lang>.json` (no `menu.json`) |
| UI strings (one per language) | `src/i18n/<lang>.json` |
| Language helpers | `src/lib/utils/languageParser.ts` |
| Content helpers | `src/lib/contentParser.astro`, `src/lib/taxonomyParser.astro` |
| Routes | `src/pages/[...lang]/**` (plus `src/pages/404.astro`) |
| Content | `src/content/<collection>/<contentDir>/` |
| Language switcher | `src/layouts/helpers/LanguageSwitcher.tsx` (rendered in `Header.astro` with `client:load`) |
| Astro i18n config | `astro.config.mjs` → `i18n` |
| Search index | `scripts/jsonGenerator.js` (loops every language) |
| Sitepins schemas | `.sitepins/schema/<collection>/<contentDir>.json`; `.sitepins/config.json` → `configs` includes `src/i18n` |

## 2. Language Configuration

`src/config/language.json` is an array:

```json
[
  { "languageName": "En", "languageCode": "en", "contentDir": "english", "weight": 1 },
  { "languageName": "Fr", "languageCode": "fr", "contentDir": "french", "weight": 2 }
]
```

- `languageCode` is used in URLs and in `menu.<code>.json` / `i18n/<code>.json` filenames.
- `contentDir` is the folder name **inside each collection** (`src/content/blog/english/`). It is not the language code.
- `weight` orders the language switcher.

`src/config/config.json` → `settings`:

- `default_language` — fallback language; its URLs have no prefix (`/about`), other languages are prefixed (`/fr/about`).
- `disable_languages` — language codes to hide without deleting their files.
- `default_language_in_subdir` — `true` prefixes the default language in links (`/en/about`). It only changes links: the default language is always built twice, with and without the prefix, and both versions are in the sitemap.

`astro.config.mjs` reads both files and sets `i18n: { locales: filteredSupportedLang, defaultLocale: default_language }`, where the list is built from `language.json` minus `disable_languages`, with no empty string.

## 3. Content Structure

Each collection holds one sub-folder per language `contentDir`, with the **same filenames** in every language:

```text
src/content/
├── homepage/{english,french}/-index.md
├── about/{english,french}/-index.md
├── contact/{english,french}/-index.md
├── blog/{english,french}/{-index.md, post-1.md, ...}
├── authors/{english,french}/{-index.md, john-doe.md, ...}
├── pages/{english,french}/{privacy-policy.md, elements.mdx}
└── sections/{english,french}/{call-to-action.md, testimonial.md}
```

- Collections in `src/content.config.ts` keep `base: "src/content/<collection>"` and a recursive pattern (`**/*.{md,mdx}`; the homepage uses `**/-*.{md,mdx}` to load only its `-index` files), so entry ids become `<contentDir>/<file>` (for example `english/post-1`).
- Single-file section collections use a one-level wildcard: `pattern: "*/call-to-action.{md,mdx}"`.
- Never add a `slug` field to the frontmatter. It replaces the entry id, so the entry no longer matches its `contentDir` and the page isn't built.
- The slug is the last id segment (`post.id.split("/").pop()`). Translations are matched by **identical filenames**, so never translate filenames.

## 4. Content Helpers (multilingual signatures)

These differ from the single-language helpers. Do not call the single-language forms here.

```ts
// list/index page of a collection for one language (returns an array, -index first)
const about = await getListPage("about", lang);      // about[0] is about/<contentDir>/-index.md

// all single entries of a collection for one language (skips -index, drafts, future dates)
const posts = await getSinglePage("blog", lang);

// a single section file: third argument is the file name inside <contentDir>/
const cta = await getSinglePage("ctaSection", lang, "call-to-action"); // cta[0]

// taxonomies take the language code first
const categories = await getTaxonomy(lang, "categories");
const allCategories = await getAllTaxonomy(lang, "categories");
```

`lang` may be `undefined` for the default language; the helpers fall back to `default_language`.

## 5. Routing

Every route lives under `src/pages/[...lang]/`. The rest parameter is empty for the default language and the language code otherwise.

**Static page** (`src/pages/[...lang]/about.astro`):

```astro
---
import Base from "@/layouts/Base.astro";
import { getListPage } from "@/lib/contentParser.astro";
import { supportedLang } from "@/lib/utils/languageParser";
import { render } from "astro:content";

export function getStaticPaths() {
  return supportedLang.map((lang) => ({ params: { lang: lang || undefined } }));
}

const { lang } = Astro.params;
const about = await getListPage("about", lang);
const { Content } = await render(about[0]);
const { title, meta_title, description, image } = about[0].data;
---

<Base title={title} meta_title={meta_title} description={description} image={image}>
  <Content />
</Base>
```

**Dynamic route** (`src/pages/[...lang]/blog/[single].astro`): build paths per language.

```ts
export async function getStaticPaths() {
  const paths = await Promise.all(
    supportedLang.map(async (lang) => {
      const posts = await getSinglePage("blog", lang);
      return posts.map((post) => ({
        params: { lang: lang || undefined, single: post.id.split("/").pop() },
        props: { post },
      }));
    }),
  );
  return paths.flat();
}
```

- `supportedLang` (from `languageParser.ts`) is `["", ...languageCodes]` minus disabled languages. The empty string produces the unprefixed default-language URLs.
- `src/pages/404.astro` stays outside `[...lang]` and reads the language with `getLangFromUrl(Astro.url)`.

## 6. Translations, Menus, and Links

`src/lib/utils/languageParser.ts` exports:

- `getLangFromUrl(url)` — language code from the current URL, or `default_language`.
- `getTranslations(lang)` — merges `menu.<lang>.json` and `i18n/<lang>.json` and adds `contentDir`. Disabled or missing languages fall back to the default.
- `slugSelector(path, lang)` — builds a localized internal URL, honoring `default_language_in_subdir` and `trailing_slash`.
- `supportedLang`, `languages`, `locales`.

In any `.astro` component or page:

```astro
---
import { getLangFromUrl, getTranslations, slugSelector } from "@/lib/utils/languageParser";

const lang = getLangFromUrl(Astro.url);
const { main, footer, read_more } = await getTranslations(lang); // menus + strings
---

<a href={slugSelector("/blog", lang)}>{read_more}</a>
```

- React islands cannot call `getTranslations`. Pass `lang` (and any strings they need) as props from the `.astro` parent, as `Base.astro` does for `<SearchModal lang={language} />` and `<Announcement lang={language} />`.
- `Base.astro` sets `<html lang={language}>`; pass `lang` to `<Base>` only when the page knows it better than the URL.
- Menu URLs in `menu.<lang>.json` stay unprefixed (`/about`); components wrap them with `slugSelector(menu.url, lang)`.

## 7. Recipes

### Add a markdown page

1. Create `src/content/pages/<contentDir>/<slug>.md` for **every** enabled language (same filename).
2. `src/pages/[...lang]/[regular].astro` renders it; no route file is needed.
3. Add the link to **every** `src/config/menu.<lang>.json`.

### Add a custom page

1. Create `src/pages/[...lang]/<slug>.astro` with the `getStaticPaths` pattern from section 5.
2. Put its copy in a collection (`src/content/<slug>/<contentDir>/-index.md`) and register the collection in `src/content.config.ts`, or put short UI labels in every `src/i18n/<lang>.json`.
3. Add the link to every `menu.<lang>.json`.

### Add a new collection

1. Add `defineCollection({ loader: glob({ pattern: "**/*.{md,mdx}", base: "src/content/<name>" }), schema })` to `src/content.config.ts` and export it.
2. Create `src/content/<name>/<contentDir>/` for every language.
3. Load it with `getListPage("<name>", lang)` / `getSinglePage("<name>", lang)`.
4. Add `.sitepins/schema/<name>/<contentDir>.json` per language if it is a growing collection.

### Add a UI string

Add the key to **every** `src/i18n/<lang>.json`, then read it through `getTranslations(lang)`. Never hardcode user-facing text in pages or components.

### Add a language

1. Add an entry to `src/config/language.json` (`languageName`, `languageCode`, `contentDir`, `weight`).
2. Copy `src/config/menu.en.json` → `menu.<code>.json` and translate the `name` values only (keep `url`s).
3. Copy `src/i18n/en.json` → `src/i18n/<code>.json` and translate the values (keep keys).
4. For every collection, copy `src/content/<collection>/english/` → `src/content/<collection>/<contentDir>/` and translate the frontmatter and body (keep filenames).
5. Add Sitepins schemas for growing collections: `.sitepins/schema/<collection>/<contentDir>.json`, with `file` pointing at a real file in that folder.
6. Run `pnpm build` and open `/<code>/` to verify.

To hide a language temporarily, add its code to `settings.disable_languages` instead of deleting files.

## 8. Adding i18n to a Single-Language Project

Only when the user explicitly asks. Convert to exactly this structure; do not invent another i18n architecture.

1. Create `src/config/language.json` and add the three `settings` keys to `config.json`.
2. Rename `src/config/menu.json` → `menu.<default>.json` and add one per extra language.
3. Create `src/i18n/<lang>.json` and move every hardcoded UI string into it.
4. Create `src/lib/utils/languageParser.ts` (implementation below).
5. Add the `i18n` block to `astro.config.mjs` (section 2).
6. Move every route from `src/pages/` into `src/pages/[...lang]/` (keep `404.astro` at the root) and add the `getStaticPaths` patterns from section 5.
7. Move content into `src/content/<collection>/<contentDir>/`, change section collection patterns to `*/<file>.{md,mdx}`, and switch `src/lib/contentParser.astro` / `taxonomyParser.astro` to the language-aware versions in the template's `multilingual` branch (signatures in section 4).
8. Wrap every internal link with `slugSelector(path, lang)` and add `LanguageSwitcher.tsx` to the header.
9. Update `scripts/jsonGenerator.js` to loop `language.json` and add `lang` to each search entry, and move Sitepins schemas to `.sitepins/schema/<collection>/<contentDir>.json`.
10. Run `pnpm build` and check every language.

<details>
<summary><code>src/lib/utils/languageParser.ts</code> (use as-is, with `src/lib/utils/basePath.ts` from Astroplate)</summary>

```typescript
import config from "../../config/config.json";
import languagesJSON from "../../config/language.json";
import { withBasePath, withoutBasePath } from "./basePath";
const { default_language } = config.settings;

const locales: { [key: string]: any } = {};

// Load menu and dictionary dynamically
languagesJSON.forEach((language) => {
  const { languageCode } = language;
  import(`../../config/menu.${languageCode}.json`).then((menu) => {
    import(`../../i18n/${languageCode}.json`).then((dictionary) => {
      locales[languageCode] = { ...menu, ...dictionary };
    });
  });
});

const languages = Object.keys(locales);
export { languages, locales };

export function getLangFromUrl(url: URL): string {
  const [, lang] = withoutBasePath(url.pathname).split("/");
  if (locales.hasOwnProperty(lang)) {
    return lang;
  }
  return default_language;
}

export const getTranslations = async (lang: string) => {
  const {
    default_language,
    disable_languages,
  }: { default_language: string; disable_languages: string[] } =
    config.settings;

  if (disable_languages.includes(lang)) {
    lang = default_language;
  }

  let language = languagesJSON.find((l) => l.languageCode === lang);

  if (!language) {
    lang = default_language;
    language = languagesJSON.find((l) => l.languageCode === default_language);
  }

  if (!language) {
    throw new Error("Default language not found");
  }

  const contentDir = language.contentDir;

  let menu, dictionary;
  try {
    menu = await import(`../../config/menu.${lang}.json`);
    dictionary = await import(`../../i18n/${lang}.json`);
  } catch (error) {
    menu = await import(`../../config/menu.${default_language}.json`);
    dictionary = await import(`../../i18n/${default_language}.json`);
  }

  return { ...menu.default, ...dictionary.default, contentDir };
};

const supportedLang = ["", ...languagesJSON.map((lang) => lang.languageCode)];
const disabledLanguages = config.settings.disable_languages as string[];

const filteredSupportedLang = supportedLang.filter(
  (lang) => !disabledLanguages.includes(lang),
);

export { filteredSupportedLang as supportedLang };

export const slugSelector = (url: string, lang: string) => {
  const { default_language, default_language_in_subdir } = config.settings;
  const { trailing_slash } = config.site;

  let constructedUrl;

  if (url === "/") {
    constructedUrl = lang === default_language ? "/" : `/${lang}`;
  } else {
    if (lang === default_language) {
      constructedUrl = url.startsWith("/") ? url : `/${url}`;
    } else {
      constructedUrl = url.startsWith("/")
        ? `/${lang}${url}`
        : `/${lang}/${url}`;
    }
  }

  if (lang === default_language && default_language_in_subdir) {
    constructedUrl = `/${lang}${constructedUrl}`;
  }

  if (trailing_slash) {
    if (!constructedUrl.endsWith("/")) {
      constructedUrl += "/";
    }
  } else {
    if (constructedUrl.endsWith("/") && constructedUrl !== "/") {
      constructedUrl = constructedUrl.slice(0, -1);
    }
  }

  return withBasePath(constructedUrl);
};
```

</details>

## Common Mistakes / What NOT to do

- **DO NOT** apply anything in this file to a single-language repo unless the user asked to convert it.
- **DO NOT** create `src/config/menu.json` or flat `src/content/<collection>/*.md` files in a multilingual repo.
- **DO NOT** use language codes as content folders (`blog/en/`) when `language.json` says `contentDir: "english"`.
- **DO NOT** add a route outside `src/pages/[...lang]/` (except `404.astro`); it will exist for the default language only.
- **DO NOT** write raw internal `href="/about"` links; use `slugSelector("/about", lang)`.
- **DO NOT** add a string, menu item, or content file to one language only. Update every language, or ask the user for the translations.
- **DO NOT** run `pnpm remove-multilang` without the user's confirmation; it deletes the other languages permanently.
