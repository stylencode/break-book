"use client";
import { MoonIcon, SunIcon } from "./icons";

export function ThemeToggle() {
  const toggle = () => {
    const dark = document.documentElement.classList.toggle("dark");
    localStorage.setItem("bb-theme", dark ? "dark" : "light");
  };
  return (
    <button type="button" onClick={toggle} aria-label="Switch light or dark theme" className="rounded-full p-2 text-muted hover:bg-chip">
      <MoonIcon className="size-5 dark:hidden" />
      <SunIcon className="hidden size-5 dark:block" />
    </button>
  );
}
