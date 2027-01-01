import { auth } from "@clerk/nextjs/server";
import { ArrowLeft, Download, ExternalLink } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import QRCode from "qrcode";
import { ClickBars } from "@/components/click-bars";
import { CopyButton } from "@/components/copy-button";
import { Breakdown } from "@/components/dashboard/breakdown";
import { DeleteLinkDialog } from "@/components/dashboard/delete-link-dialog";
import { LinkFormDialog } from "@/components/dashboard/link-form-dialog";
import { ShareButton } from "@/components/share-button";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { CHART_DAYS, getLinkDetails } from "@/data/links";
import {
  formatCount,
  formatCountry,
  formatDate,
  formatDateTime,
  formatDevice,
  formatReferrer,
  isExpired,
} from "@/lib/format";
import { getRequestOrigin } from "@/lib/request-origin";

export const metadata: Metadata = {
  title: "Link details — Shortly",
};

// The largest value of the Postgres integer column
const MAX_ID = 2_147_483_647;

function Detail({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="break-words">{children}</dd>
    </div>
  );
}

export default async function LinkDetailsPage({ params }: PageProps<"/dashboard/links/[id]">) {
  const { userId } = await auth.protect();
  const { id: idParam } = await params;
  const id = Number(idParam);
  if (!/^\d+$/.test(idParam) || id > MAX_ID) notFound();

  const link = await getLinkDetails(userId, id);
  if (!link) notFound();

  const shortUrl = `${await getRequestOrigin()}/${link.shortCode}`;
  const qrCode = await QRCode.toDataURL(shortUrl, { margin: 2, width: 512 });
  const expired = isExpired(link.expiresAt);
  const heading = link.title ?? `/${link.shortCode}`;

  return (
    <div className="flex flex-col gap-6">
      <Link
        className="inline-flex items-center gap-1.5 self-start text-sm text-muted-foreground hover:text-foreground"
        href="/dashboard"
      >
        <ArrowLeft aria-hidden="true" className="size-4" />
        All links
      </Link>

      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="min-w-0 break-words text-3xl font-semibold tracking-tight">{heading}</h1>
          <Badge variant={expired ? "outline" : "secondary"}>{expired ? "Expired" : "Active"}</Badge>
        </div>
        <div className="flex items-center gap-1">
          <span className="truncate font-mono">{shortUrl}</span>
          <CopyButton url={shortUrl} />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <ShareButton title={link.title ?? undefined} url={shortUrl} />
          <a
            className={buttonVariants({ size: "sm", variant: "outline" })}
            href={shortUrl}
            rel="noreferrer"
            target="_blank"
          >
            <ExternalLink aria-hidden="true" data-icon="inline-start" />
            Open
          </a>
          <LinkFormDialog
            link={{
              id: link.id,
              originalUrl: link.originalUrl,
              title: link.title,
              shortCode: link.shortCode,
            }}
          />
          <DeleteLinkDialog id={link.id} returnToDashboard shortCode={link.shortCode} />
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-[1fr_16rem]">
        <Card>
          <CardHeader>
            <CardTitle>Details</CardTitle>
          </CardHeader>
          <CardContent>
            <dl className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <Detail label="Long URL">
                  <a
                    className="break-all underline-offset-4 hover:underline"
                    href={link.originalUrl}
                    rel="noreferrer"
                    target="_blank"
                  >
                    {link.originalUrl}
                  </a>
                </Detail>
              </div>
              <Detail label="Total clicks">{formatCount(link.clickCount)}</Detail>
              <Detail label="Last click">
                {link.lastClickedAt ? formatDateTime(link.lastClickedAt) : "No clicks yet"}
              </Detail>
              <Detail label="Created">{formatDate(link.createdAt)}</Detail>
              <Detail label={expired ? "Expired" : "Expires"}>
                {link.expiresAt ? formatDate(link.expiresAt) : "Never"}
              </Detail>
            </dl>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>QR code</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col items-center gap-3">
            <Image
              alt={`QR code for ${shortUrl}`}
              className="size-44 rounded-lg"
              height={512}
              src={qrCode}
              unoptimized
              width={512}
            />
            <a
              className={buttonVariants({ size: "sm", variant: "outline" })}
              download={`${link.shortCode}.png`}
              href={qrCode}
            >
              <Download aria-hidden="true" data-icon="inline-start" />
              Download PNG
            </a>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Clicks</CardTitle>
          <CardDescription>Last {CHART_DAYS} days (UTC)</CardDescription>
        </CardHeader>
        <CardContent>
          <ClickBars days={link.dailyClicks} />
        </CardContent>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2">
        <Breakdown
          format={formatReferrer}
          title="Referrers"
          total={link.clickCount}
          values={link.referrers}
        />
        <Breakdown
          format={formatCountry}
          title="Countries"
          total={link.clickCount}
          values={link.countries}
        />
        <Breakdown
          format={formatDevice}
          title="Devices"
          total={link.clickCount}
          values={link.devices}
        />
        <Breakdown
          format={(browser) => browser ?? "Unknown"}
          title="Browsers"
          total={link.clickCount}
          values={link.browsers}
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent clicks</CardTitle>
        </CardHeader>
        <CardContent>
          {link.recentClicks.length === 0 ? (
            <p className="text-sm text-muted-foreground">No clicks yet.</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Time</TableHead>
                  <TableHead>Referrer</TableHead>
                  <TableHead>Country</TableHead>
                  <TableHead>Device</TableHead>
                  <TableHead>Browser</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {link.recentClicks.map((click) => (
                  <TableRow key={click.id}>
                    <TableCell>{formatDateTime(click.clickedAt)}</TableCell>
                    <TableCell>{formatReferrer(click.referrer)}</TableCell>
                    <TableCell>{formatCountry(click.country)}</TableCell>
                    <TableCell>{formatDevice(click.device)}</TableCell>
                    <TableCell>{click.browser ?? "Unknown"}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
