"use client";

import { Check, Share2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCopy } from "@/lib/use-copy";

const labels = { idle: "Share", copied: "Link copied", failed: "Couldn't copy" };
const icons = { idle: Share2, copied: Check, failed: X };

/** Opens the device's share menu, or copies the link where there isn't one. */
export function ShareButton({ url, title }: { url: string; title?: string }) {
  const { status, copy } = useCopy();
  const Icon = icons[status];

  async function share() {
    if (navigator.share) {
      try {
        await navigator.share({ url, title });
        return;
      } catch (error) {
        // The visitor closed the share menu
        if (error instanceof DOMException && error.name === "AbortError") return;
      }
    }
    await copy(url);
  }

  return (
    <Button onClick={share} size="sm" variant="outline">
      <Icon aria-hidden="true" data-icon="inline-start" />
      <span aria-live="polite">{labels[status]}</span>
    </Button>
  );
}
