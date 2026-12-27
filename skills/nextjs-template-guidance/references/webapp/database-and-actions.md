# Database & Server Actions (Web App)

> For web apps built from Authplate. For websites, use the files directly in `references/`.

PostgreSQL 15 or later through **Prisma 8**. Prisma 7 commands (`prisma generate`, `prisma migrate dev`) and queries (`prisma.user.findUnique`) don't work here. Check the installed version's docs or the existing code before writing a query from memory.

| File | Purpose |
| --- | --- |
| `src/prisma/contract.prisma` | Schema. The only file you edit. |
| `src/prisma/contract.json`, `contract.d.ts` | Generated and committed. Never edit. |
| `src/lib/prisma.ts` | Exports the client as `db` |
| `migrations/` | Migrations and snapshots. Commit them. |

Models: `User`, `Session`, `Account`, `Verification` (needed by Better Auth), `Subscription`, and `Payment`.

## Change the schema

1. Edit `src/prisma/contract.prisma`.
2. `pnpm db:plan --name add_projects` writes a migration to `migrations/app/` and regenerates the contract files. Review it.
3. `pnpm db:migrate` applies it.
4. Commit the schema, the contract files, and `migrations/`.

`pnpm db:push` updates a development database without a migration. Use it only for prototyping. In production run `pnpm db:migrate:prod`. **Before you run a migration or push, check which database `DATABASE_URL` points to, and ask the user if it isn't a local or development one.**

Follow the existing models: `id String @id @onCreate(cuid(2))`, `createdAt DateTime @default(now())`, `updatedAt DateTime @onCreate(now()) @onUpdate(now())`, and `@@index([userId])` on tables that belong to a user.

## Query

```ts
import { db } from "@/lib/prisma";

const user = await db.orm.public.User.where({ email }).first();

const payments = await db.orm.public.Payment.where({ userId })
  .include("subscription")
  .orderBy((p) => p.createdAt.desc())
  .all();
```

For comparisons, pass a function (`.where((s) => s.nextBillingDate.lt(new Date()))`) and combine conditions with `and` and `or` from `@prisma/orm-postgres/orm-client`. See `src/app/actions/subscriptions/index.ts`.

## Server Actions

Mutations go in `src/app/actions/<domain>/index.ts`, not in API routes. API routes are for Better Auth and external webhooks.

Wrap the body in `safeAction` from `src/app/actions/index.ts`. It returns `{ success: true, data }` or `{ success: false, error }` and turns Zod errors into field messages:

```ts
"use server";

import { getServerAuth } from "@/lib/auth/auth-server";
import { z } from "zod";
import { safeAction, TResult } from "..";

const projectSchema = z.object({ name: z.string().min(1) });

export async function createProject(
  _state: TResult<{ name: string }>,
  formData: FormData,
) {
  return safeAction(async () => {
    const session = await getServerAuth();
    if (!session) throw new Error("You are not signed in");

    const { name } = projectSchema.parse(Object.fromEntries(formData));
    // write to the database with session.user.id
    return { name };
  });
}
```

In a Client Component, run it with `useMutation` from `src/hooks/useMutation.ts` (`onSuccess`, `onError`, `isPending`).

Functions that take a `userId` argument, such as `getUserPaymentHistory(userId)`, are called from Server Components with the id from the session. Don't add `"use server"` to those files, or any visitor could call them with another user's id.

## Pricing and billing

No payment provider is connected. The template includes:

- pricing tiers in `src/config/pricing.ts`, shown on the homepage; their buttons link to `/contact`
- `Subscription` and `Payment` tables, shown on `/dashboard/subscriptions` and `/dashboard/billing`
- Stripe clients in `src/lib/utils/stripe.ts` and `getStripe.ts`, which nothing uses yet

To take payments, add a checkout and a webhook route (`src/app/api/…/route.ts`) that verifies the provider's signature and writes to those tables. Save the tier's `id` as the subscription's `planId`, so the matching pricing card shows as active.

## Common Mistakes / What NOT to do

- **DO NOT** edit `contract.json`, `contract.d.ts`, or an applied migration.
- **DO NOT** use `pnpm db:push` on a production database.
- **DO NOT** remove or rename columns of the Better Auth models without changing `auth.ts`.
- **DO NOT** write to the database from a Client Component; call a Server Action.
