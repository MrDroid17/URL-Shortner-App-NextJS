"use client";

import { Link2, Search, SearchX } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, type MouseEvent } from "react";
import { CopyButton } from "@/components/copy-button";
import { DeleteLinkDialog } from "@/components/dashboard/delete-link-dialog";
import { LinkFormDialog } from "@/components/dashboard/link-form-dialog";
import { Badge } from "@/components/ui/badge";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatCount } from "@/lib/format";

export type LinkRow = {
  id: number;
  shortCode: string;
  shortUrl: string;
  originalUrl: string;
  title: string | null;
  clickCount: number;
  expired: boolean;
};

function StatusBadge({ expired }: { expired: boolean }) {
  return <Badge variant={expired ? "outline" : "secondary"}>{expired ? "Expired" : "Active"}</Badge>;
}

function LongUrl({ url, className }: { url: string; className?: string }) {
  return (
    <a
      className={`block truncate text-muted-foreground underline-offset-4 hover:underline ${className ?? ""}`}
      href={url}
      rel="noreferrer"
      target="_blank"
      title={url}
    >
      {url}
    </a>
  );
}

function Row({ link }: { link: LinkRow }) {
  const router = useRouter();
  const href = `/dashboard/links/${link.id}`;

  function openDetails(event: MouseEvent<HTMLTableRowElement>) {
    const target = event.target as Element;
    // Events from the edit and delete dialogs bubble here although they are outside the row
    if (!event.currentTarget.contains(target) || target.closest("a, button")) return;
    // Leave text selection alone
    if (window.getSelection()?.toString()) return;
    router.push(href);
  }

  return (
    <TableRow className="cursor-pointer" onClick={openDetails}>
      <TableCell className="w-1/2 max-w-0">
        <div className="flex items-center gap-1">
          <a
            className="min-w-0 whitespace-normal break-all font-mono text-xs underline-offset-4 hover:underline sm:truncate sm:text-sm"
            href={link.shortUrl}
            rel="noreferrer"
            target="_blank"
            title={link.shortUrl}
          >
            {link.shortUrl}
          </a>
          <CopyButton url={link.shortUrl} />
        </div>
        <LongUrl className="text-xs md:hidden" url={link.originalUrl} />
        <div className="mt-1 sm:hidden">
          <StatusBadge expired={link.expired} />
        </div>
      </TableCell>
      <TableCell className="hidden w-1/2 max-w-0 md:table-cell">
        <LongUrl url={link.originalUrl} />
      </TableCell>
      <TableCell className="text-right tabular-nums">
        <Link
          aria-label={`${formatCount(link.clickCount)} clicks, view details for ${link.shortCode}`}
          className="underline underline-offset-4"
          href={href}
        >
          {formatCount(link.clickCount)}
        </Link>
      </TableCell>
      <TableCell className="hidden sm:table-cell">
        <StatusBadge expired={link.expired} />
      </TableCell>
      <TableCell>
        <div className="flex justify-end gap-1">
          <LinkFormDialog link={link} />
          <DeleteLinkDialog id={link.id} shortCode={link.shortCode} />
        </div>
      </TableCell>
    </TableRow>
  );
}

export function LinksTable({ links }: { links: LinkRow[] }) {
  const searchParams = useSearchParams();
  const [query, setQuery] = useState(() => searchParams.get("q") ?? "");

  function search(value: string) {
    setQuery(value);

    // Next.js picks this up in its router without requesting the page again
    const params = new URLSearchParams(window.location.search);
    if (value) params.set("q", value);
    else params.delete("q");
    const suffix = params.size > 0 ? `?${params}` : "";
    window.history.replaceState(null, "", `${window.location.pathname}${suffix}`);
  }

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

  const needle = query.trim().toLowerCase();
  const matches = links.filter((link) =>
    [link.shortUrl, link.originalUrl, link.title ?? ""].some((value) =>
      value.toLowerCase().includes(needle),
    ),
  );

  return (
    <div className="flex flex-col gap-3">
      <div className="relative">
        <Search
          aria-hidden="true"
          className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
        />
        <Input
          aria-label="Search links"
          className="h-9 pl-8"
          onChange={(event) => search(event.target.value)}
          placeholder="Search by short URL, long URL or title"
          type="search"
          value={query}
        />
      </div>

      {matches.length === 0 ? (
        <Empty className="border">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <SearchX aria-hidden="true" />
            </EmptyMedia>
            <EmptyTitle>No matching links</EmptyTitle>
            <EmptyDescription>Try a different search.</EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <div className="rounded-xl border bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Short URL</TableHead>
                <TableHead className="hidden md:table-cell">Long URL</TableHead>
                <TableHead className="text-right">Clicks</TableHead>
                <TableHead className="hidden sm:table-cell">Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody className="[&_td]:py-3">
              {matches.map((link) => (
                <Row key={link.id} link={link} />
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}
