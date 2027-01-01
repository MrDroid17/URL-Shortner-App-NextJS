import type { DailyClicks } from "@/data/links";
import { formatCount, formatDate } from "@/lib/format";

const parseDay = (date: string) => new Date(`${date}T00:00:00Z`);

export function ClickBars({ days }: { days: DailyClicks[] }) {
  const highest = Math.max(...days.map((day) => day.clicks), 1);
  const total = days.reduce((sum, day) => sum + day.clicks, 0);

  return (
    <div>
      <div
        aria-label={`${formatCount(total)} clicks in the last ${days.length} days`}
        className="flex h-36 items-end gap-1.5 rounded-2xl bg-muted/60 px-3 pb-3 pt-5"
        role="img"
      >
        {days.map(({ date, clicks }) => (
          <span
            className={`min-h-0.5 flex-1 rounded-t-sm ${clicks === highest ? "bg-primary" : "bg-primary/30"}`}
            key={date}
            style={{ height: `${(clicks / highest) * 100}%` }}
            title={`${formatDate(parseDay(date))}: ${formatCount(clicks)}`}
          />
        ))}
      </div>
      <div className="mt-2 flex justify-between px-1 text-xs text-muted-foreground">
        <span>{formatDate(parseDay(days[0].date))}</span>
        <span>Today</span>
      </div>
    </div>
  );
}
