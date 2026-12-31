import { Link2 } from "lucide-react";
import Link from "next/link";

export function BrandMark({ href }: { href: string }) {
  return (
    <Link className="flex items-center gap-2.5" href={href} aria-label="Shortly home">
      <span className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground">
        <Link2 aria-hidden="true" className="size-5" />
      </span>
      <span className="text-xl font-semibold tracking-tight">shortly</span>
      <span className="text-xl font-semibold text-primary">.</span>
    </Link>
  );
}
