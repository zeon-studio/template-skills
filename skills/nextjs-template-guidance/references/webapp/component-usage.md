# Component Usage (Web App)

> For web apps built from Authplate. For websites, use `references/website/`.

| Folder | Content | Import |
| --- | --- | --- |
| `src/layouts/components/ui/` | shadcn/ui components built on Base UI | `@/components/ui/button` |
| `src/layouts/components/` | Small reusable components: `Logo`, `BlogCard`, `PricingCard`, `PasswordInput`, `OtpTimer`, `SubmitButton`, `ThemeSwitcher`, `Icons` | `@/components/Logo` |
| `src/layouts/components/Form/` | Sign-in, sign-up, OTP, password, and profile forms | `@/components/Form/LoginForm` |
| `src/layouts/partials/` | Page sections and wrappers: `Header`, `Footer`, `PageHeader`, `SeoMeta`, `Providers`, `UserProfileMenu`, `CallToAction`, `Testimonials` | `@/partials/PageHeader` |
| `src/layouts/helpers/` | `Announcement`, `MDXContent`, `ImageFallback`, `DynamicIcon` | `@/helpers/MDXContent` |
| `src/layouts/shortcodes/` | Components usable in Markdown content, registered in `all.tsx` | `@/shortcodes/Button` |

List these folders before creating anything; the component may already exist. Some filenames differ from the component name (`OtpVerfyForm.tsx` exports `OtpVerifyForm`), so check before importing.

## UI components

Use the components in `components/ui/` for buttons, inputs, cards, dialogs, tables, tabs, and so on. Don't add another UI library.

To add one:

```bash
pnpm dlx shadcn@latest add dialog
```

Then check the result:

- It landed in `src/layouts/components/ui/`.
- It imports from `@base-ui/react`, not `@radix-ui/*`. Base UI uses the `render` prop where Radix uses `asChild`. The template's `button`, `alert-dialog`, `dropdown-menu`, and `sheet` also accept `asChild` through a small wrapper, but a newly added component doesn't. Compare with an existing component.
- It didn't overwrite a component that the project had changed.

Notifications use `toast` from `@/components/ui/toast`. The `Toaster` is already in `src/app/layout.tsx`.

## Forms

Follow `LoginForm.tsx`: `react-hook-form` with `zodResolver`, a schema from `src/lib/validation/`, and the `Form*` components from `@/components/ui/form`. Auth forms call the methods in `auth-client.ts`; other forms call a Server Action (`references/webapp/database-and-actions.md`).

## Server and Client Components

- Pages and sections are Server Components. Load data in the page and pass it down as props.
- Add `"use client"` only to the interactive part, such as a form or menu.
- Client Components can't import `auth-server.ts`, `prisma.ts`, or `contentParser.ts`.

## Common Mistakes / What NOT to do

- **DO NOT** hardcode the site name, logo, or menu links. Read them from `src/config/`.
- **DO NOT** hardcode marketing copy in components. Put it in `src/content/`. Labels of app screens (buttons, table headers, form fields) can stay in the component.
- **DO NOT** use hex colors; use the theme classes (`references/webapp/styling-and-theming.md`).
