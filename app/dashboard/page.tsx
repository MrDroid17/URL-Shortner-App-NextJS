import { auth } from "@clerk/nextjs/server";
import { Info } from "lucide-react";
import type { Metadata } from "next";
import { LinkFormDialog } from "@/components/dashboard/link-form-dialog";
import { LinksTable } from "@/components/dashboard/links-table";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { getLinksByUserId } from "@/data/links";
import { isExpired } from "@/lib/format";
import { getRequestOrigin } from "@/lib/request-origin";

export const metadata: Metadata = {
  title: "Dashboard — Shortly",
};

export default async function DashboardPage() {
  const { userId } = await auth.protect();
  const [links, origin] = await Promise.all([getLinksByUserId(userId), getRequestOrigin()]);
  const rows = links.map(({ id, shortCode, originalUrl, title, clickCount, expiresAt }) => ({
    id,
    shortCode,
    shortUrl: `${origin}/${shortCode}`,
    originalUrl,
    title,
    clickCount,
    expired: isExpired(expiresAt),
  }));

  return (
    <div className="flex flex-col gap-6">
      <Alert>
        <Info aria-hidden="true" />
        <AlertTitle>What you can do here</AlertTitle>
        <AlertDescription>
          Create short links, copy them to share, and edit or delete them. Select a link to see its
          QR code, clicks, referrers, countries, devices and browsers.
        </AlertDescription>
      </Alert>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Your links</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {links.length} {links.length === 1 ? "link" : "links"}
          </p>
        </div>
        <LinkFormDialog />
      </div>
      <LinksTable links={rows} />
    </div>
  );
}
