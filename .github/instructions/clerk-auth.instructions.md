---
applyTo: "**/*.{ts,tsx,js,jsx}"
description: "Authentication and authorization requirements using Clerk with Next.js"
---

# Clerk Authentication Instructions

Use the `clerk-nextjs-patterns` skill for every authentication or authorization task.

## Required Provider

- Implement authentication only with `@clerk/nextjs` and `@clerk/nextjs/server`.
- Wrap the application in `<ClerkProvider>` in the root layout.
- Use Clerk prebuilt components for sign-in, sign-up, user management, and organization management unless the task explicitly requires custom UI.
- Do not add NextAuth/Auth.js, Better Auth, Supabase Auth, Lucia, Passport, custom sessions, custom password handling, or manually implemented cookies or JWT-based login.
- Do not introduce new auth environment variables. Clerk's standard publishable-key and secret-key configuration is required; keep secrets server-side.

## Project Runtime

This project uses Next.js 16 App Router, Next.js 7-era Clerk SDK patterns, React 19, and `proxy.ts`.

- Keep `clerkMiddleware()` in `proxy.ts`; keep it bare and do not turn it into an authorization boundary.
- Keep the existing proxy matcher, including static-file exclusions, `'/__clerk/:path*'`, and `/(api|trpc)(.*)` behavior.
- Do not use deprecated `createRouteMatcher`.
- Do not create `middleware.ts` for this project; use `proxy.ts`.
- If route protection is needed, protect the resource itself rather than relying only on proxy logic.

## Server and Client Boundaries

Server code:

- Import `auth`, `currentUser`, or Clerk server helpers from `@clerk/nextjs/server`.
- Always await `auth()` before reading properties.
- Use `isAuthenticated` for authentication checks and `has()` or `auth.protect()` for authorization.
- Use `await auth.protect()` at the start of protected Pages, Route Handlers, and Server Functions.
- In Clerk Core 2 projects, use `!!userId` instead of `isAuthenticated`; this project currently uses Clerk 7/Core 3 patterns.

Client code:

- Mark interactive components with `'use client'`.
- Import hooks only from `@clerk/nextjs`.
- Use `useAuth()` or `useUser()` for client state and UI.
- Use `<Show>` for Clerk client/server auth and entitlement rendering.
- Do not import server-only Clerk helpers or call `auth()` in a Client Component.

## Protect Every Resource

Do not treat proxy or layout checks as the security boundary:

- Pages: call `await auth.protect()` at the top of the page and add a nearby `loading.tsx` when the whole page is protected.
- Route Handlers: call `await auth.protect()` or explicitly return `401` for unauthenticated and `403` for authenticated users without permission.
- Server Actions: call `await auth.protect()` or `await auth()` and reject unauthenticated mutations at the start of the action. The only exception is the intentionally public `shortenUrl` action in `app/actions.ts`, which rate limits signed-out visitors and expires their links.
- Layout checks supplement page checks only; they never replace checks on each page or mutation.

Example:

```tsx
import { auth } from '@clerk/nextjs/server'

export default async function ProtectedPage() {
  await auth.protect()
  return <h1>Protected</h1>
}
```

## Authorization

- Prefer permission checks such as `has({ permission: 'org:invoices:create' })` over role checks.
- Use `<Show when={{ permission: 'org:invoices:create' }}>` for Clerk entitlements in UI.
- Use `auth.protect({ permission: 'org:invoices:create' })` for protected server resources.
- Reserve role checks for cases where the role itself is a genuine requirement.
- If organization context is required, verify `orgId`/`orgSlug` explicitly rather than assuming one is active.
- Return `401` for missing authentication and `403` for an authenticated but unauthorized request.

## Cache Components

Next.js Cache Components may be enabled. Request-time auth data must not be rendered outside a request boundary:

- Wrap Server Components that call `auth()` or `currentUser()` in `<Suspense>`.
- Wrap server-rendered `<Show>` usage in `<Suspense>`.
- Keep `<ClerkProvider>` and static layout UI outside auth-dependent boundaries.
- Never call `auth()` or `currentUser()` inside `'use cache'`.
- Extract `userId` outside the cache and pass it into the cached function as an argument.
- Add `loading.tsx` for whole-page `auth.protect()`, `redirectToSignIn()`, or `redirect()` protection.
- Wrap catch-all `<SignIn />`, `<SignUp />`, `<UserProfile />`, and `<OrganizationProfile />` routes in `<Suspense>`.

## Webhooks and External APIs

- Verify Clerk webhook deliveries with Clerk's `verifyWebhook()` pattern and do not use session auth for webhook routes.
- Use Clerk JWT templates and `getToken({ template: '...' })` for external APIs.
- If a standalone API needs Clerk session-token verification, use Clerk's `@clerk/backend` verification APIs rather than maintaining a separate auth implementation.
- For machine APIs, use Clerk token protection such as `auth.protect({ token: 'm2m_token' })` when appropriate.

## Validation

Before completing auth work:

- Run the smallest relevant test or build check.
- For Next.js 16 builds, run `npm run build` and inspect route prerender failures.
- Confirm signed-out behavior, permission failures, and server mutation protection.
- Verify that no protected data is returned by a streaming redirect or accidentally exposed to clients.
