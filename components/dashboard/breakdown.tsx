import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { ClickValue } from "@/data/links";
import { formatCount } from "@/lib/format";

export function Breakdown({
  title,
  values,
  total,
  format,
}: {
  title: string;
  values: ClickValue[];
  total: number;
  format: (value: string | null) => string;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent>
        {values.length === 0 ? (
          <p className="text-sm text-muted-foreground">No clicks yet.</p>
        ) : (
          <ul className="flex flex-col gap-3">
            {values.map(({ value, clicks }) => (
              <li className="flex flex-col gap-1" key={value ?? ""}>
                <div className="flex justify-between gap-3 text-sm">
                  <span className="truncate">{format(value)}</span>
                  <span className="tabular-nums text-muted-foreground">{formatCount(clicks)}</span>
                </div>
                <div aria-hidden="true" className="h-1.5 rounded-full bg-muted">
                  <div
                    className="h-full rounded-full bg-primary"
                    style={{ width: `${(clicks / total) * 100}%` }}
                  />
                </div>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
