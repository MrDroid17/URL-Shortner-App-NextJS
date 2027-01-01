import {
  ArrowDown,
  ArrowRight,
  BarChart3,
  Check,
  Link2,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { Show, SignInButton, SignUpButton, UserButton } from "@clerk/nextjs";
import Link from "next/link";
import { Suspense } from "react";
import { BrandMark } from "@/components/brand-mark";
import { ShortenForm } from "@/components/shorten-form";
import { SiteStats } from "@/components/site-stats";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button, buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

const features = [
  {
    icon: Link2,
    title: "Short links, your way",
    description:
      "Turn long URLs into clean, memorable links that are easy to share anywhere.",
  },
  {
    icon: BarChart3,
    title: "Know what’s working",
    description:
      "See clicks at a glance and understand where your audience is coming from.",
  },
  {
    icon: ShieldCheck,
    title: "Share with confidence",
    description:
      "Keep your links organized and your destination clear from the very first click.",
  },
];

const steps = [
  {
    number: "01",
    title: "Paste your long link",
    description: "Start with any URL you want to make easier to share.",
  },
  {
    number: "02",
    title: "Make it yours",
    description: "Create a neat, memorable short link for your next big idea.",
  },
  {
    number: "03",
    title: "Share and learn",
    description: "Put it out into the world, then see how people engage.",
  },
];

/** Signed-in visitors go to their links; everyone else stays on this page. */
function HomeLogo() {
  const topLogo = <BrandMark href="#top" />;

  return (
    <Suspense fallback={topLogo}>
      <Show when="signed-in" fallback={topLogo}>
        <BrandMark href="/dashboard" />
      </Show>
    </Suspense>
  );
}

export default function Home() {
  return (
    <main id="top" className="min-h-screen overflow-hidden">
      <header className="mx-auto flex w-full max-w-7xl items-center justify-between px-5 py-5 max-[359px]:flex-wrap max-[359px]:gap-y-3 sm:px-8 lg:px-10">
        <HomeLogo />
        <nav aria-label="Main navigation" className="hidden items-center gap-8 md:flex">
          <a className="text-sm text-muted-foreground transition-colors hover:text-foreground" href="#features">
            Features
          </a>
          <a className="text-sm text-muted-foreground transition-colors hover:text-foreground" href="#how-it-works">
            How it works
          </a>
        </nav>
        <div className="flex items-center gap-2 sm:gap-3">
          <ThemeToggle />
          <Suspense>
            <Show when="signed-out">
              <SignInButton mode="modal">
                <Button size="lg" variant="ghost">
                  Log in
                </Button>
              </SignInButton>
              <SignUpButton mode="modal">
                <Button size="lg">
                  Get started
                  <ArrowRight aria-hidden="true" className="hidden sm:block" data-icon="inline-end" />
                </Button>
              </SignUpButton>
            </Show>
            <Show when="signed-in">
              <Link className={buttonVariants({ size: "lg", variant: "ghost" })} href="/dashboard">
                Dashboard
              </Link>
              <UserButton />
            </Show>
          </Suspense>
        </div>
      </header>

      <section className="mx-auto grid w-full max-w-7xl items-center gap-14 px-5 pb-20 pt-10 sm:px-8 sm:pb-28 sm:pt-16 lg:grid-cols-[0.92fr_1.08fr] lg:gap-10 lg:px-10 lg:pb-32 lg:pt-20">
        <div className="relative z-10 mx-auto w-full max-w-xl text-center lg:mx-0 lg:text-left">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-primary/15 bg-primary/5 px-3.5 py-1.5 text-xs font-medium text-primary">
            <Sparkles aria-hidden="true" className="size-3.5" />
            A little link goes a long way
          </div>
          <h1 className="text-5xl font-semibold leading-[1.05] tracking-[-0.055em] sm:text-6xl lg:text-7xl">
            Make every
            <br />
            link <span className="text-primary">count.</span>
          </h1>
          <p className="mx-auto mt-6 max-w-lg text-base leading-7 text-muted-foreground sm:text-lg sm:leading-8 lg:mx-0">
            Shorten, share, and understand every click. The simple link tool for
            everything you put out into the world.
          </p>
          <div className="mt-8 scroll-mt-8" id="shorten">
            <ShortenForm />
          </div>
          <a
            className="mt-2 inline-flex h-9 items-center gap-2 px-3 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
            href="#how-it-works"
          >
            See how it works
            <ArrowDown aria-hidden="true" className="size-4" />
          </a>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-muted-foreground lg:justify-start">
            <span className="inline-flex items-center gap-1.5">
              <Check aria-hidden="true" className="size-3.5 text-primary" />
              No account needed
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Check aria-hidden="true" className="size-3.5 text-primary" />
              No credit card needed
            </span>
          </div>
        </div>
        <div className="pt-2 sm:px-6 lg:px-0">
          <Suspense
            fallback={<Skeleton className="mx-auto h-[28rem] w-full max-w-[610px] rounded-xl" />}
          >
            <SiteStats />
          </Suspense>
        </div>
      </section>

      <section aria-label="Product benefits" className="border-y border-border/70 bg-card/70">
        <div className="mx-auto grid max-w-7xl grid-cols-1 divide-y divide-border/70 px-5 sm:px-8 md:grid-cols-3 md:divide-x md:divide-y-0 lg:px-10">
          {[
            ["Less link clutter", "Clean links that fit anywhere"],
            ["More useful insight", "Know what gets people clicking"],
            ["One simple workspace", "Keep your links in one place"],
          ].map(([title, description]) => (
            <div className="flex flex-col gap-1 py-5 text-center md:py-7" key={title}>
              <p className="text-sm font-semibold">{title}</p>
              <p className="text-xs text-muted-foreground">{description}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-28 lg:px-10" id="features">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold text-primary">A better kind of link</p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
            Small links. Big possibilities.
          </h2>
          <p className="mt-4 leading-7 text-muted-foreground">
            Everything you need to make sharing easier and learn a little more
            along the way.
          </p>
        </div>
        <div className="mt-12 grid gap-4 md:grid-cols-3">
          {features.map(({ icon: Icon, title, description }) => (
            <article
              className="rounded-3xl border border-border/70 bg-card p-6 sm:p-7"
              key={title}
            >
              <span className="flex size-11 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                <Icon aria-hidden="true" className="size-5" />
              </span>
              <h3 className="mt-6 text-lg font-semibold tracking-tight">{title}</h3>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">{description}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="bg-card/70" id="how-it-works">
        <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-24 lg:px-10">
          <div className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:items-end">
            <div className="max-w-lg">
              <p className="text-sm font-semibold text-primary">Three simple steps</p>
              <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
                From long URL to
                <br className="hidden sm:block" /> ready to share.
              </h2>
              <p className="mt-4 leading-7 text-muted-foreground">
                No complicated setup. Just the essentials to create a link
                you’ll be happy to share.
              </p>
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              {steps.map(({ number, title, description }) => (
                <article className="rounded-3xl border border-border/70 bg-background p-5" key={number}>
                  <p className="text-sm font-semibold text-primary">{number}</p>
                  <h3 className="mt-6 text-base font-semibold">{title}</h3>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">{description}</p>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-28 lg:px-10">
        <div className="relative overflow-hidden rounded-[2rem] bg-primary px-6 py-12 text-center text-primary-foreground sm:px-12 sm:py-16">
          <div aria-hidden="true" className="absolute -right-16 -top-32 size-80 rounded-full border border-primary-foreground/10" />
          <div aria-hidden="true" className="absolute -bottom-52 -left-20 size-96 rounded-full border border-primary-foreground/10" />
          <div className="relative mx-auto max-w-2xl">
            <p className="text-sm font-medium text-primary-foreground/75">Your next great link is one click away</p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
              Ready to make it count?
            </h2>
            <p className="mx-auto mt-4 max-w-lg leading-7 text-primary-foreground/75">
              Start with a link. See where it takes you.
            </p>
            <a
              className={cn(
                buttonVariants({ size: "lg", variant: "secondary" }),
                "mt-7 bg-background text-foreground hover:bg-background/90",
              )}
              href="#shorten"
            >
              Shorten a link
              <ArrowRight aria-hidden="true" data-icon="inline-end" />
            </a>
          </div>
        </div>
      </section>

      <footer className="border-t border-border/70">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-5 py-7 sm:flex-row sm:px-8 lg:px-10">
          <HomeLogo />
          <p className="text-xs text-muted-foreground">
            Make every link count.
          </p>
          <a
            className="text-xs text-muted-foreground transition-colors hover:text-foreground"
            href="#top"
          >
            Back to top <span aria-hidden="true">↑</span>
          </a>
        </div>
      </footer>
    </main>
  );
}
