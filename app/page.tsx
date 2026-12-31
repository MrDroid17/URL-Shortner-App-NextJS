import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  Check,
  Globe2,
  Link2,
  MousePointer2,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { Show, SignInButton, SignUpButton, UserButton } from "@clerk/nextjs";
import { Suspense } from "react";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";

const chartBars = [28, 42, 34, 57, 45, 70, 54, 82, 61, 93, 72, 100, 68, 84, 58, 76, 48, 65];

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

function BrandMark() {
  return (
    <a className="flex items-center gap-2.5" href="#top" aria-label="Shortly home">
      <span className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground">
        <Link2 aria-hidden="true" className="size-5" />
      </span>
      <span className="text-xl font-semibold tracking-tight">shortly</span>
      <span className="text-xl font-semibold text-primary">.</span>
    </a>
  );
}

function ProductPreview() {
  return (
    <div className="relative mx-auto w-full max-w-[610px]">
      <div
        aria-hidden="true"
        className="absolute -inset-8 rounded-[3rem] bg-primary/5 blur-3xl"
      />
      <div className="relative overflow-hidden rounded-3xl border border-border/80 bg-card shadow-[0_30px_90px_-40px_rgba(54,44,114,0.28)]">
        <div className="flex items-center justify-between border-b border-border/70 px-5 py-4 sm:px-7">
          <div className="flex items-center gap-2.5">
            <span className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Link2 aria-hidden="true" className="size-4" />
            </span>
            <span className="text-sm font-semibold">Your workspace</span>
          </div>
          <span className="rounded-full bg-secondary px-3 py-1 text-xs font-medium text-secondary-foreground">
            Sample workspace
          </span>
        </div>

        <div className="p-5 sm:p-7">
          <div className="mb-5 flex items-end justify-between gap-4">
            <div>
              <p className="text-sm text-muted-foreground">Total clicks</p>
              <p className="mt-1 text-3xl font-semibold tracking-tight sm:text-4xl">
                24,891
              </p>
            </div>
            <span className="mb-1 inline-flex items-center gap-1 rounded-full bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary">
              <ArrowUpRight aria-hidden="true" className="size-3.5" />
              18.6%
            </span>
          </div>

          <div
            aria-label="Sample weekly click activity chart"
            className="flex h-36 items-end gap-1.5 rounded-2xl bg-muted/60 px-3 pb-3 pt-5 sm:gap-2.5 sm:px-5"
            role="img"
          >
            {chartBars.map((height, index) => (
              <span
                className={`flex-1 rounded-t-sm ${index === 11 ? "bg-primary" : "bg-primary/20"}`}
                key={`${height}-${index}`}
                style={{ height: `${height}%` }}
              />
            ))}
          </div>
          <div className="mt-2 flex justify-between px-1 text-[11px] text-muted-foreground">
            <span>Mon</span>
            <span>Wed</span>
            <span>Fri</span>
            <span>Sun</span>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-3">
            <div className="rounded-2xl border border-border/70 p-4">
              <div className="flex items-center gap-2 text-muted-foreground">
                <MousePointer2 aria-hidden="true" className="size-4" />
                <span className="text-xs">Unique visitors</span>
              </div>
              <p className="mt-2 text-xl font-semibold">18,204</p>
            </div>
            <div className="rounded-2xl border border-border/70 p-4">
              <div className="flex items-center gap-2 text-muted-foreground">
                <Globe2 aria-hidden="true" className="size-4" />
                <span className="text-xs">Top location</span>
              </div>
              <p className="mt-2 text-xl font-semibold">New York, US</p>
            </div>
          </div>

          <div className="mt-5 flex items-center justify-between gap-4 rounded-2xl bg-muted/60 px-4 py-3.5">
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">shortly.link/spring-launch</p>
              <p className="mt-0.5 truncate text-xs text-muted-foreground">
                yourbrand.com/campaigns/spring-launch
              </p>
            </div>
            <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-background text-primary">
              <ArrowUpRight aria-hidden="true" className="size-4" />
            </span>
          </div>
        </div>
      </div>
      <div className="absolute -bottom-5 -left-5 hidden items-center gap-3 rounded-2xl border border-border/70 bg-card px-4 py-3 shadow-lg sm:flex">
        <span className="flex size-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <Sparkles aria-hidden="true" className="size-4" />
        </span>
        <div>
          <p className="text-xs font-semibold">Ready to share</p>
          <p className="mt-0.5 text-[11px] text-muted-foreground">Your next link starts here</p>
        </div>
        <Check aria-hidden="true" className="ml-1 size-4 text-primary" />
      </div>
    </div>
  );
}

export default function Home() {
  return (
    <main id="top" className="min-h-screen overflow-hidden">
      <header className="mx-auto flex w-full max-w-7xl items-center justify-between px-5 py-5 sm:px-8 lg:px-10">
        <BrandMark />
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
                <Button className="hidden sm:inline-flex" size="lg" variant="ghost">
                  Log in
                </Button>
              </SignInButton>
              <SignUpButton mode="modal">
                <Button size="lg">
                  Get started
                  <ArrowRight aria-hidden="true" data-icon="inline-end" />
                </Button>
              </SignUpButton>
            </Show>
            <Show when="signed-in">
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
          <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row sm:justify-center lg:justify-start">
            <SignUpButton mode="modal">
              <Button className="w-full sm:w-auto" size="lg">
                Create your first link
                <ArrowRight aria-hidden="true" data-icon="inline-end" />
              </Button>
            </SignUpButton>
            <a
              className="inline-flex h-9 items-center gap-2 px-3 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
              href="#how-it-works"
            >
              See how it works
              <ArrowDown aria-hidden="true" className="size-4" />
            </a>
          </div>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-muted-foreground lg:justify-start">
            <span className="inline-flex items-center gap-1.5">
              <Check aria-hidden="true" className="size-3.5 text-primary" />
              Free to get started
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Check aria-hidden="true" className="size-3.5 text-primary" />
              No credit card needed
            </span>
          </div>
        </div>
        <div className="pt-2 sm:px-6 lg:px-0">
          <ProductPreview />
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
            <SignUpButton mode="modal">
              <Button className="mt-7 bg-background text-foreground hover:bg-background/90" size="lg" variant="secondary">
                Get started for free
                <ArrowRight aria-hidden="true" data-icon="inline-end" />
              </Button>
            </SignUpButton>
          </div>
        </div>
      </section>

      <footer className="border-t border-border/70">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-5 py-7 sm:flex-row sm:px-8 lg:px-10">
          <BrandMark />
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
