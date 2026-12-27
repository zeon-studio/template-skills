# Adding New Pages (Web App)

> For web apps built from Authplate. For websites, use `references/website/`.

Routes live in `src/app/` (App Router). Pick the location by who may see the page:

| Page | Location | Protection |
| --- | --- | --- |
| Text page (privacy, terms) | `src/content/pages/<slug>.md`, rendered by `src/app/[regular]/page.tsx` | Public |
| Public page with custom layout | `src/app/<slug>/page.tsx` | Public |
| App screen with sidebar | `src/app/(dashboard)/dashboard/<slug>/page.tsx` | Login |
| App screen without sidebar | `src/app/(protected)/<slug>/page.tsx` | Login, checked in the page |
| Sign-in style page | `src/app/(auth)/<slug>/page.tsx` | Signed-out users only |

Route groups (names in parentheses) don't appear in the URL.

## Text page from Markdown

Create `src/content/pages/my-page.md`. The filename becomes the URL (`/my-page`):

```markdown
---
title: "My Page"
meta_title: ""
description: "Short description for search engines"
draft: false
---

Content goes here.
```

Don't add a route in `src/app/` for it; `[regular]` already renders it.

## Public page with a custom layout

Create `src/app/my-page/page.tsx`. Keep the text in `src/content/` and read it with `getListPage`:

```tsx
import { getListPage } from "@/lib/contentParser";
import PageHeader from "@/partials/PageHeader";
import SeoMeta from "@/partials/SeoMeta";
import { TRegularPage } from "@/types";

export default function MyPage() {
  const { frontmatter }: TRegularPage = getListPage("my-page/_index.md");
  const { title, meta_title, description, image } = frontmatter;

  return (
    <>
      <SeoMeta
        title={title}
        meta_title={meta_title}
        description={description}
        image={image}
      />
      <PageHeader title={title} />
      <section className="section-sm">
        <div className="container">{/* sections */}</div>
      </section>
    </>
  );
}
```

`SeoMeta` sets the title and meta tags. Don't also export `metadata` from the same page, or the tags appear twice. Link the page in `src/config/menu.json` → `main` or `footer`, and add its path to `publicRoutes` in `src/app/sitemap.ts`.

## Dashboard page

1. Create `src/app/(dashboard)/dashboard/reports/page.tsx`:

   ```tsx
   import { getServerAuth } from "@/lib/auth/auth-server";
   import { redirect } from "next/navigation";

   export default async function Reports() {
     const session = await getServerAuth();
     if (!session) {
       redirect(`/signin?from=${encodeURIComponent("/dashboard/reports")}`);
     }

     return (
       <div className="px-6 py-8">
         <h1 className="mb-2 text-2xl font-semibold">Reports</h1>
       </div>
     );
   }
   ```

2. Add it to `src/config/menu.json` → `dashboard`:

   ```json
   { "name": "Reports", "url": "/dashboard/reports", "icon": "Reports" }
   ```

3. `icon` is a key of the `icons` object in `src/layouts/components/Icons.tsx`, not any Lucide name. Add the icon there first, or the sidebar crashes.

Check the session in the page even though `src/app/(dashboard)/layout.tsx` does too. Next.js doesn't rerun a layout on every navigation.

## Protected page without the sidebar

Create it in `src/app/(protected)/` with the same session check. This group has no layout, so nothing protects the page if you forget the check. Then add its path:

- to `matcher` in `src/proxy.ts`, so signed-out users are redirected before the page renders
- to `llms.exclude` in `src/config/config.json`, so it isn't listed for AI agents

Paths below `/dashboard` are already covered by both.

## Make the homepage public

By default `/` is the pricing page and requires a login. For a public landing page:

1. Move `src/app/(protected)/page.tsx` to a new URL, for example `src/app/(protected)/plans/page.tsx`. Two pages can't both render `/`.
2. Create `src/app/page.tsx` and keep its text in `src/content/homepage/_index.md`.
3. In `src/proxy.ts`, replace `"/"` in `matcher` with the new path (`"/plans"`).
4. In `src/config/config.json`, replace `"/"` in `llms.exclude` with the new path, and add `"/"` to `publicRoutes` in `src/app/sitemap.ts`.
5. Choose where users land after sign-in. The fallback is `"/"` in `src/app/(auth)/layout.tsx`, `src/app/(auth)/signin/page.tsx`, and the forms in `src/layouts/components/Form/`. Use a dashboard page such as `/dashboard/subscriptions`.
6. Update `src/config/menu.json` and the expected paths in `tests/routes/proxy.routes.test.ts`, then run `pnpm test`.

## Common Mistakes / What NOT to do

- **DO NOT** create a root `pages/` directory.
- **DO NOT** rely on `src/proxy.ts` for security. It only checks that a session cookie exists, not that it is valid.
- **DO NOT** use `useSession()` in Server Components. Use `getServerAuth()`.
- **DO NOT** add a private page without adding its path to `llms.exclude`.
