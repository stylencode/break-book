"use client";
import Link from "next/link";
import { useInstallPrompt } from "@/lib/install-prompt";
import { CloseIcon } from "./icons";
import { DownloadIcon } from "./welcome/Install";

/**
 * A slim "get the app" bar for people reading in a phone browser. Hidden in
 * the installed app, on wide screens (the header has the link), and once
 * closed (the root layout's script marks the page before paint).
 */
export function InstallBanner() {
  const { canPrompt, installed, prompt } = useInstallPrompt();
  if (installed) return null;
  const close = () => {
    localStorage.setItem("bb-install-banner", "closed");
    document.documentElement.classList.add("install-dismissed");
  };
  const label = "Get BreakBook on your phone. It's free.";
  return (
    <div className="flex items-center gap-3 bg-accent px-4 py-2 text-sm text-on-accent md:hidden standalone:hidden install-dismissed:hidden">
      <DownloadIcon className="size-4 shrink-0" />
      {canPrompt ? (
        <button type="button" onClick={() => void prompt()} className="flex-1 text-left font-semibold">{label}</button>
      ) : (
        <Link href="/#install" className="flex-1 font-semibold">{label}</Link>
      )}
      <button type="button" onClick={close} aria-label="Close" className="-m-1 p-1"><CloseIcon className="size-4" /></button>
    </div>
  );
}
