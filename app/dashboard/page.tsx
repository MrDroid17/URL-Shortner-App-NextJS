import { auth } from "@clerk/nextjs/server";
import type { Metadata } from "next";
import { LinkFormDialog } from "@/components/dashboard/link-form-dialog";
import { LinkList } from "@/components/dashboard/link-list";
import { getLinksByUserId } from "@/data/links";

export const metadata: Metadata = {
  title: "Dashboard — Shortly",
};

export default async function DashboardPage() {
  const { userId } = await auth.protect();
  const links = await getLinksByUserId(userId);
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Your links</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {links.length} {links.length === 1 ? "link" : "links"}
          </p>
        </div>
        <LinkFormDialog />
      </div>
      <LinkList links={links} />
    </div>
  );
}
