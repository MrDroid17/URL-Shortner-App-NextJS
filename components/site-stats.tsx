import { Globe2, MousePointer2 } from "lucide-react";
import { connection } from "next/server";
import { ClickBars } from "@/components/click-bars";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { CHART_DAYS, getSiteStats } from "@/data/links";
import { formatCount, formatCountry, formatReferrer } from "@/lib/format";

function Highlight({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Globe2;
  label: string;
  value: string;
}) {
  return (
    <div className="min-w-0 rounded-2xl border border-border/70 p-4">
      <div className="flex items-center gap-2 text-muted-foreground">
        <Icon aria-hidden="true" className="size-4" />
        <span className="text-xs">{label}</span>
      </div>
      <p className="mt-2 truncate text-xl font-semibold" title={value}>
        {value}
      </p>
    </div>
  );
}

export async function SiteStats() {
  // Keeps the build from querying the database
  await connection();
  const stats = await getSiteStats().catch((error) => {
    console.error("Failed to load site statistics", error);
    return null;
  });

  return (
    <Card className="mx-auto w-full max-w-[610px]">
      <CardHeader>
        <CardTitle>Shortly in numbers</CardTitle>
        <CardDescription>Totals across all links, over the last {CHART_DAYS} days below.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-5">
        {!stats ? (
          <p className="text-sm text-muted-foreground">Statistics are unavailable right now.</p>
        ) : (
          <>
            <dl className="grid grid-cols-2 gap-3">
              {[
                ["Total clicks", stats.totalClicks],
                ["Short links", stats.totalLinks],
              ].map(([label, value]) => (
                <div key={label}>
                  <dt className="text-sm text-muted-foreground">{label}</dt>
                  <dd className="mt-1 text-3xl font-semibold tracking-tight sm:text-4xl">
                    {formatCount(Number(value))}
                  </dd>
                </div>
              ))}
            </dl>
            <ClickBars days={stats.dailyClicks} />
            <div className="grid grid-cols-2 gap-3">
              <Highlight
                icon={MousePointer2}
                label="Top referrer"
                value={
                  stats.topReferrer === undefined
                    ? "No clicks yet"
                    : formatReferrer(stats.topReferrer)
                }
              />
              <Highlight icon={Globe2} label="Top country" value={formatCountry(stats.topCountry)} />
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
