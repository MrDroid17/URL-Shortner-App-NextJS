---
applyTo: "**/*.{ts,tsx,js,jsx}"
description: "Server Component data fetching and Drizzle query boundaries"
---

# Data Fetching Instructions

## Required Data-Read Path

- Fetch application data only in React Server Components, such as App Router pages, layouts, and server-rendered child components.
- Put database read helpers in the repository-root `/data` directory and import them through the `@/data/...` alias.
- Server Components call these helpers and render the returned data. Keep query implementation out of UI components.
- Do not fetch application data from Client Components, including with `fetch`, effects, hooks, SWR, or React Query.
- Do not expose internal application reads through Route Handlers or Server Actions. Server Actions are for mutations, not reads.

## Drizzle and SQL Boundary

- Keep all Drizzle ORM and raw SQL access inside helper functions in `/data`.
- Never import the database client, Drizzle query builders, or SQL utilities into a Server Component or Client Component.
- Helpers should expose focused, typed functions that return the data needed by their callers; do not return database clients or query builders.
- Keep authorization and user/organization scoping correct for every query. Do not rely on UI visibility or a caller having passed through a protected page.

## Server and Client Boundary

- Keep pages and components as Server Components by default. Add `"use client"` only for interactivity or browser APIs.
- Pass the minimum required, serializable data from Server Components to Client Components as props.
- Keep database credentials and server-only data-access code out of the client module graph.
- Use the existing loading and streaming patterns, such as `<Suspense>` or `loading.tsx`, when a read should not block the entire route.
