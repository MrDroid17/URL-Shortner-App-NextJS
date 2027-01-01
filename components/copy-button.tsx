"use client";

import { Check, Copy, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCopy } from "@/lib/use-copy";

const icons = { idle: Copy, copied: Check, failed: X };
const messages = { idle: "", copied: "Link copied", failed: "Couldn't copy the link" };

export function CopyButton({ url }: { url: string }) {
  const { status, copy } = useCopy();
  const Icon = icons[status];

  return (
    <>
      <Button
        aria-label={`Copy ${url}`}
        onClick={() => copy(url)}
        size="icon-sm"
        title={messages[status] || "Copy link"}
        variant="ghost"
      >
        <Icon aria-hidden="true" />
      </Button>
      <span className="sr-only" role="status">
        {messages[status]}
      </span>
    </>
  );
}
