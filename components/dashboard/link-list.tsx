import { Link2 } from "lucide-react";
import { DeleteLinkDialog } from "@/components/dashboard/delete-link-dialog";
import { LinkFormDialog } from "@/components/dashboard/link-form-dialog";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import type { UserLink } from "@/data/links";

const dateFormat = new Intl.DateTimeFormat("en-US", {
  dateStyle: "medium",
  timeZone: "UTC",
});

const countryNames = new Intl.DisplayNames(["en"], { type: "region" });

function getStatus({ expiresAt }: UserLink) {
  if (expiresAt && expiresAt <= new Date()) return "Expired";
  return "Active";
}

function TopValues({
  label,
  values,
  fallback,
  format = (value) => value,
}: {
  label: string;
  values: UserLink["topReferrers"];
  fallback: string;
  format?: (value: string) => string;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      {values.map(({ value, clicks }) => (
        <dd key={value ?? ""}>
          <Badge variant="outline">
            {value ? format(value) : fallback} · {clicks.toLocaleString("en-US")}
          </Badge>
        </dd>
      ))}
    </div>
  );
}

function LinkCard({ link }: { link: UserLink }) {
  const status = getStatus(link);
  const editable = {
    id: link.id,
    originalUrl: link.originalUrl,
    title: link.title,
    shortCode: link.shortCode,
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="truncate">{link.title ?? `/${link.shortCode}`}</CardTitle>
        <CardDescription className="truncate font-mono">/{link.shortCode}</CardDescription>
        <CardAction className="flex gap-1">
          <LinkFormDialog link={editable} />
          <DeleteLinkDialog id={link.id} shortCode={link.shortCode} />
        </CardAction>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <a
          className="truncate underline-offset-4 hover:underline"
          href={link.originalUrl}
          rel="noreferrer"
          target="_blank"
        >
          {link.originalUrl}
        </a>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted-foreground">
          <Badge variant={status === "Active" ? "secondary" : "outline"}>{status}</Badge>
          <span>
            {link.clickCount.toLocaleString("en-US")}{" "}
            {link.clickCount === 1 ? "click" : "clicks"}
          </span>
          <span>Created {dateFormat.format(link.createdAt)}</span>
        </div>
        {link.clickCount > 0 && (
          <dl className="flex flex-col gap-2">
            <TopValues fallback="Direct" label="Top referrers" values={link.topReferrers} />
            <TopValues
              fallback="Unknown"
              format={(code) => countryNames.of(code) ?? code}
              label="Top countries"
              values={link.topCountries}
            />
          </dl>
        )}
      </CardContent>
    </Card>
  );
}

export function LinkList({ links }: { links: UserLink[] }) {
  if (links.length === 0) {
    return (
      <Empty className="border">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <Link2 aria-hidden="true" />
          </EmptyMedia>
          <EmptyTitle>No links yet</EmptyTitle>
          <EmptyDescription>Create your first short link with the New link button.</EmptyDescription>
        </EmptyHeader>
      </Empty>
    );
  }

  return (
    <ul className="flex flex-col gap-3">
      {links.map((link) => (
        <li className="min-w-0" key={link.id}>
          <LinkCard link={link} />
        </li>
      ))}
    </ul>
  );
}
