# Authentication (Better Auth) (Web App)

> For web apps built from Authplate. For websites, use the files directly in `references/`.

| File | Purpose |
| --- | --- |
| `src/lib/auth/auth.ts` | Server configuration: providers, plugins, user fields, hooks |
| `src/lib/auth/auth-client.ts` | Client hooks and methods: `useSession`, `signIn`, `signUp`, `signOut`, `emailOtp`, `updateUser`, … |
| `src/lib/auth/auth-server.ts` | `getServerAuth()` for Server Components and Server Actions |
| `src/lib/auth/server-validation-schema.ts` | Zod schemas used by the auth hooks |
| `src/app/api/auth/[...all]/route.ts` | Serves every Better Auth endpoint. Don't write your own auth routes. |
| `src/proxy.ts` | Early redirect of signed-out users to `/signin?from=<path>` |

If the project has a Better Auth skill in `.agents/skills/`, or the `better-auth` MCP server in `.mcp.json`, use it for API details. This file covers how the template is wired.

## Defaults

- **Email and password** with bcrypt hashing. The email must be verified before sign-in.
- **OTP email** through the `emailOTP` plugin: 6 digits, 15 minutes, 3 attempts, stored hashed. It replaces verification links and handles password reset.
- **Google and GitHub** sign-in. `mapProfileToUser` fills `firstName`, `lastName`, and `provider`.
- **Sessions** last 7 days and refresh daily, with a 5-minute cookie cache. A revoked session can therefore look valid for up to 5 minutes.
- **Rate limiting** from `RATELIMIT_WINDOW` and `RATELIMIT_MAX`, active in production only.
- Better Auth's `name` is stored as `firstName`.

The database adapter is `prismaAdapter` from `@prisma/orm-better-auth`, not `better-auth/adapters/prisma`. It supports a limited Better Auth range, so `better-auth` is pinned with `~`. Check the adapter's supported version before upgrading.

## Read the session

Server Component or Server Action:

```tsx
import { getServerAuth } from "@/lib/auth/auth-server";
import { redirect } from "next/navigation";

const session = await getServerAuth();
if (!session) redirect("/signin");
session.user.firstName;
```

Client Component:

```tsx
"use client";
import { useSession } from "@/lib/auth/auth-client";

const { data: session, isPending } = useSession();
```

## Protect data

1. `src/proxy.ts` redirects early. It only looks for a cookie, so it is not a security check.
2. Layouts and pages call `getServerAuth()`.
3. **Every Server Action that reads or changes private data calls `getServerAuth()` itself** and takes the user id from the session. Anyone can call an exported `"use server"` function with any arguments, so never trust a user id sent by the client.

## Recipes

### Add a social provider

1. Add the client ID and secret to `.env`, `.env.example`, and `src/lib/env.ts`.
2. Add the provider to `socialProviders` in `auth.ts`, with `mapProfileToUser` returning `name`, `firstName`, `lastName`, and `provider`.
3. Add a button to the sign-in and sign-up pages that calls `signIn.social({ provider: "discord", callbackURL })`.
4. Tell the user to register `<BETTER_AUTH_URL>/api/auth/callback/<provider>` as the redirect URL. They create the credentials and put them in `.env`.

### Add a user field

1. Add the field to the `User` model in `src/prisma/contract.prisma`, then create and apply a migration (`references/webapp/database-and-actions.md`).
2. Add it to `user.additionalFields` in `auth.ts`. Set `input: false` for anything users must not set themselves, such as a role or plan.
3. Update the Zod schemas in `src/lib/validation/user.schema.ts` and the forms that use it.

### Change the emails

The templates are in `src/app/actions/sender/index.ts` (Nodemailer with Gmail, using `SENDER_EMAIL` and `SENDER_PASSWORD`). They contain the name "Authplate"; replace it with the project's name. For Gmail, `SENDER_PASSWORD` is an app password.

## Common Mistakes / What NOT to do

- **DO NOT** call `getServerAuth()` in Client Components or `useSession()` in Server Components.
- **DO NOT** skip the Zod schemas; the `hooks.before` middleware in `auth.ts` validates sign-up and OTP requests with them.
- **DO NOT** redirect on the cookie alone. An expired cookie would loop between `/signin` and the protected page.
- **DO NOT** hardcode the site URL. Use `BETTER_AUTH_URL`.
- **DO NOT** commit `.env`.
