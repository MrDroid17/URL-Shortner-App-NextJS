# Shortly

A URL shortener with click analytics, built with [Next.js](https://nextjs.org), Clerk, Drizzle
and Neon Postgres.

## Features

- Shorten a link with or without an account, then copy or share it
- Dashboard table of your links with search, copy, edit and delete
- A page per link with a downloadable QR code, clicks over the last 14 days, referrers,
  countries, devices, browsers and recent clicks
- Landing page totals taken from real data, refreshed every few minutes

Clicks from known bots aren't counted. Device and browser are recorded only for clicks made
after those columns were added, and country needs a host that sends it, such as Vercel.
`dashboard` is reserved and can't be used as a short code.

## Getting Started

Create a `.env` file:

```bash
DATABASE_URL=                       # Neon Postgres connection string
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=
CLERK_SECRET_KEY=
IP_HASH_SECRET=                     # any long random string
```

`IP_HASH_SECRET` is used to rate limit links made without an account, without storing IP
addresses. Generate one with
`node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`, and set it on the
host as well. The limit relies on the host overwriting `x-forwarded-for`, as Vercel does.

Apply the database schema (run it again after pulling schema changes):

```bash
npx drizzle-kit push
```

Then run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
