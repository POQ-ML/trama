"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "./ThemeProvider";
import { Button } from "./ui/button";

/** Quick light/dark switch; the full preference (including "system") lives in /configuracoes. */
export default function ThemeToggle(): JSX.Element {
  const { resolvedTheme, setTheme } = useTheme();
  const dark = resolvedTheme === "dark";
  const label = dark ? "Ativar tema claro" : "Ativar tema escuro";

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      aria-label={label}
      title={label}
      onClick={() => setTheme(dark ? "light" : "dark")}
    >
      {dark
        ? <Sun size={15} strokeWidth={1.75} aria-hidden="true" />
        : <Moon size={15} strokeWidth={1.75} aria-hidden="true" />}
    </Button>
  );
}
