---
applyTo: "**/*.{ts,tsx,js,jsx}"
description: "Server Action and data-access requirements for application mutations"
---

# Data Mutation Instructions

## Required Mutation Path

- Perform all application data mutations through Next.js Server Actions. Do not mutate data from Client Components, Server Components, Route Handlers, or other direct database call sites.
- One exception: the `app/[shortCode]/route.ts` redirect records each click through a `/data` helper, because following a link is a `GET` request that cannot invoke a Server Action.
- Invoke Server Actions from Client Components only. Do not invoke them from Server Components or call them as ordinary server-side helpers.
- Keep each action focused on input validation, authentication/authorization, calling a data helper, and any required cache invalidation.
- Use the appropriate Next.js cache API, such as `revalidatePath` or `updateTag`, after a successful mutation when affected data is cached.

## Server Action Contracts

- Define Server Actions with explicit, strict TypeScript argument and return types. Do not accept `FormData`, `any`, or untyped arguments.
- Pass a typed object (or other explicitly typed value) from the Client Component. Convert form fields to the action's typed input shape in the client before invoking it; client-side validation does not replace server validation.
- Validate every value received from the client with a Zod schema inside the Server Action before using it. Do not trust TypeScript types or client validation as runtime validation. Use Zod from the project dependencies; add it as a dependency if it is not already available.
- Authenticate and authorize each action independently. Derive user or organization identity from the authenticated server context, not from client-supplied ownership fields, and scope the mutation accordingly. The one public action is `shortenUrl` in `app/actions.ts`: signed-out visitors may call it, and their links must stay rate limited and expiring.
- Return only a small, explicitly typed, serializable result needed by the UI. Do not return raw database records, query results, or internal errors.
- Make failures explicit: return a typed validation/result error or throw an appropriate error. Do not silently ignore invalid input or database failures.

## Database Access Boundary

- Put mutation helpers in the repository-root `/data` directory and import them through the `@/data/...` alias.
- Data helpers wrap Drizzle ORM queries and expose focused, typed functions for specific operations.
- Server Actions must call these helpers; they must never import or interact with the Drizzle client/query builders or execute raw SQL.
- Keep all Drizzle ORM and raw SQL access inside `/data` helpers. Do not import database code into Client Components.
- Helpers must enforce relevant ownership or scope constraints in the database operation; never rely only on UI visibility or checks performed by the caller.
