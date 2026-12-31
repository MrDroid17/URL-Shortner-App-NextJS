"use client";

import { Moon, Sun } from "lucide-react";
import { useLayoutEffect } from "react";
import { Button } from "@/components/ui/button";
import { THEME_STORAGE_KEY } from "@/lib/theme";

function readStoredTheme() {
  try {
    return localStorage.getItem(THEME_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function ThemeToggle() {
  useLayoutEffect(() => {
    const systemDark = window.matchMedia("(prefers-color-scheme: dark)");
    const sync = () => {
      const theme = readStoredTheme();
      document.documentElement.classList.toggle(
        "dark",
        theme ? theme === "dark" : systemDark.matches,
      );
    };

    // Also restores the class that React clears on a development remount.
    sync();
    systemDark.addEventListener("change", sync);
    return () => systemDark.removeEventListener("change", sync);
  }, []);

  function toggleTheme() {
    const isDark = document.documentElement.classList.toggle("dark");
    try {
      localStorage.setItem(THEME_STORAGE_KEY, isDark ? "dark" : "light");
    } catch {
      // Storage is blocked: the choice lasts until the page reloads.
    }
  }

  return (
    <Button aria-label="Toggle dark mode" onClick={toggleTheme} size="icon-lg" variant="ghost">
      <Moon aria-hidden="true" className="dark:hidden" />
      <Sun aria-hidden="true" className="hidden dark:block" />
    </Button>
  );
}
