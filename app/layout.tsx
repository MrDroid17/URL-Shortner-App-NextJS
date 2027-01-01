import type { Metadata } from 'next'
import { ClerkProvider } from '@clerk/nextjs'
import { ThemeScript } from '@/components/theme-script'
import './globals.css'

export const metadata: Metadata = {
  title: 'Shortly — Make every link count',
  description:
    'Shorten, share, and understand every click. Create clean, memorable links with Shortly.',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className="h-full antialiased" suppressHydrationWarning>
      <head>
        <ThemeScript />
      </head>
      <body className="min-h-full flex flex-col">
        <ClerkProvider
          // "Fallback", so a visitor sent to sign in from a protected page still returns to it.
          signInFallbackRedirectUrl="/dashboard"
          signUpFallbackRedirectUrl="/dashboard"
          appearance={{
            // Theme tokens, so Clerk's modals follow light and dark mode.
            variables: {
              colorPrimary: 'var(--primary)',
              colorPrimaryForeground: 'var(--primary-foreground)',
              colorBackground: 'var(--card)',
              colorForeground: 'var(--card-foreground)',
              colorMuted: 'var(--muted)',
              colorMutedForeground: 'var(--muted-foreground)',
              colorInput: 'var(--background)',
              colorInputForeground: 'var(--foreground)',
              colorNeutral: 'var(--foreground)',
              colorBorder: 'var(--foreground)',
              colorRing: 'var(--ring)',
              colorDanger: 'var(--destructive)',
            },
          }}
        >
          {children}
        </ClerkProvider>
      </body>
    </html>
  )
}