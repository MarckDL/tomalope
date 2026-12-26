"use client";

import { Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";

export function ThemeToggle() {
  function toggle() {
    const apply = () => {
      const dark = document.documentElement.classList.toggle("dark");
      try { localStorage.setItem("theme", dark ? "dark" : "light"); } catch { /* Sin almacenamiento, el tema dura hasta recargar. */ }
    };
    if (document.startViewTransition) document.startViewTransition(apply);
    else apply();
  }
  return (
    <Button type="button" variant="ghost" size="icon" onClick={toggle} aria-label="Cambiar entre modo claro y oscuro">
      <Sun aria-hidden="true" className="hidden size-5 dark:block" />
      <Moon aria-hidden="true" className="size-5 dark:hidden" />
    </Button>
  );
}
