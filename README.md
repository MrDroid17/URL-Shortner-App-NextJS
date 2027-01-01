# Shortly

Shortly is a URL shortener `with click analytics`. It turns a long URL into a short one that is
easy to share, then shows how often it was opened and where the visitors came from.

## What it does

- Shortens a link `with or without an account`, then lets you copy or share it
- Lists your links on a dashboard with `search, copy, edit and delete`
- Gives each link its own page with a `downloadable QR code, clicks over the last 14 days`,
 `referrers, countries, devices, browsers and recent clicks`
- Shows totals across all links on the landing page, refreshed every few minutes

Without an account, `links expire after 7 days` and you can create up to 5 per hour. With an
account, links don't expire and the limit is 30 per hour.

Clicks from known bots aren't counted. `Country is only available on a host that sends it`,
such as Vercel, so it shows as "Unknown" locally. `dashboard` is reserved and can't be used as a
short code.

## Demo

### [Demo URL: https://url-shortner-mrdroid17.vercel.app](https://url-shortner-mrdroid17.vercel.app)

To try the dashboard without signing up, use this shared test account:

| Email           | Password    |
| --------------- | ----------- |
| `test@test.com` | `test@2627` |

Anyone can use this account, so don't save anything private in it.


<div align="center">
	<img src="demo/urlshortner-demo.gif" width="840" alt="Shortly URL shortener landing page displayed in a Chrome browser on a desktop. The clean, light interface highlights three features at the top: Short links, your way; Know what’s working; and Share with confidence. Below is the section Three simple steps, with From long URL to ready to share on the left and three numbered cards labeled 01 Paste your long link, 02 Make it yours, and 03 Share and learn. Browser tabs and desktop icons frame the page, giving the scene a calm, polished appearance.">
</div>

## Tech stack

| Technology                                       | What it does here                                                                        |
| ------------------------------------------------ | ---------------------------------------------------------------------------------------- |
| [Next.js 16](https://nextjs.org)                 | App framework: App Router, Server Components, Server Actions and the short link redirect |
| [React 19](https://react.dev)                    | Builds the user interface                                                                |
| [TypeScript](https://www.typescriptlang.org)     | Adds static types across the whole codebase                                              |
| [Clerk](https://clerk.com)                       | Handles sign-up, sign-in and protection of the dashboard                                 |
| [Neon](https://neon.com)                         | Serverless Postgres database that stores links and clicks                                |
| [Drizzle ORM](https://orm.drizzle.team)          | Type-safe database queries, with Drizzle Kit to apply the schema                         |
| [Tailwind CSS 4](https://tailwindcss.com)        | Utility classes for styling, including light and dark themes                             |
| [shadcn/ui](https://ui.shadcn.com)               | Reusable UI components such as tables, dialogs and cards                                 |
| [Base UI](https://base-ui.com)                   | Accessible, unstyled primitives underneath the shadcn components                         |
| [Zod](https://zod.dev)                           | Validates form input on the server                                                       |
| [qrcode](https://github.com/soldair/node-qrcode) | Generates the QR code for each link                                                      |
| [Lucide](https://lucide.dev)                     | Icon set                                                                                 |
| [ESLint](https://eslint.org)                     | Checks code quality                                                                      |
| [Vercel](https://vercel.com)                     | Hosts the app and provides the visitor's country                                         |

## Environment setup

You need a [Neon](https://neon.com) project and a [Clerk](https://dashboard.clerk.com)
application. Create a `.env` file in the project root:

```bash
DATABASE_URL=
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=
CLERK_SECRET_KEY=
IP_HASH_SECRET=
```

| Variable                            | Where to get it                          |
| ----------------------------------- | ---------------------------------------- |
| `DATABASE_URL`                      | Connection string of your Neon project   |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | API keys page of your Clerk application  |
| `CLERK_SECRET_KEY`                  | API keys page of your Clerk application  |
| `IP_HASH_SECRET`                    | Any long random string that you generate |

Generate `IP_HASH_SECRET` with:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

It is used to rate limit links made without an account, without storing IP addresses. The limit
relies on the host overwriting `x-forwarded-for`, as Vercel does.

Use the file name `.env`, because Drizzle Kit doesn't read `.env.local`. Never commit it. When
you deploy, add the same four variables on the host.

## Run locally

Requires Node.js 20.19 or later (on Node 22, 22.12 or later) and npm.

1. Clone the repository and install dependencies:

   ```bash
   git clone https://github.com/MrDroid17/URL-Shortner-App-NextJS.git
   cd URL-Shortner-App-NextJS
   npm install
   ```

2. Create the `.env` file described in [Environment setup](#environment-setup).

3. Create the database tables (run this again after pulling schema changes):

   ```bash
   npx drizzle-kit push
   ```

4. Start the development server:

   ```bash
   npm run dev
   ```

5. Open [http://localhost:3000](http://localhost:3000).

Other commands:

| Command         | What it does                |
| --------------- | --------------------------- |
| `npm run build` | Creates a production build  |
| `npm start`     | Serves the production build |
| `npm run lint`  | Runs ESLint                 |
