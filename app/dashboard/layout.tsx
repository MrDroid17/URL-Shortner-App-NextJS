import { UserButton } from "@clerk/nextjs";
import { Suspense } from "react";
import { BrandMark } from "@/components/brand-mark";
import { ThemeToggle } from "@/components/theme-toggle";

export default function DashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="min-h-screen">
      <header className="border-b border-border/70">
        <div className="mx-auto flex w-full max-w-4xl items-center justify-between px-5 py-4">
          <BrandMark href="/dashboard" />
          <div className="flex items-center gap-3">
            <ThemeToggle />
            <Suspense>
              <UserButton />
            </Suspense>
          </div>
        </div>
      </header>
      <main className="mx-auto w-full max-w-4xl px-5 py-8">{children}</main>
    </div>
  );
}
