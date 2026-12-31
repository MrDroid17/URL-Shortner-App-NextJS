"use client";

import { themeScript } from "@/lib/theme";

// The differing `type` stops React from warning about rendering a <script> on the client.
export function ThemeScript() {
  return (
    <script
      type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: themeScript }}
    />
  );
}
