"use client";
import { useSyncExternalStore } from "react";

/**
 * Chrome, Edge and Samsung Internet fire `beforeinstallprompt` when BreakBook can be
 * installed. We keep that event so the welcome page's Install button can open the
 * browser's own install dialog. Safari never fires it, so the page shows the
 * Share, then Add to Home Screen steps instead.
 */
type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

export type Platform = "ios" | "android" | "desktop";

let deferred: BeforeInstallPromptEvent | null = null;
let installedNow = false;
let version = 0;
const listeners = new Set<() => void>();
const notify = () => {
  version++;
  listeners.forEach((l) => l());
};

if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    deferred = e as BeforeInstallPromptEvent;
    notify();
  });
  window.addEventListener("appinstalled", () => {
    deferred = null;
    installedNow = true;
    notify();
  });
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
};

function isStandalone() {
  return matchMedia("(display-mode: standalone)").matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;
}

export function detectPlatform(): Platform {
  const ua = navigator.userAgent;
  // iPadOS says it is a Mac, so a touch screen gives it away.
  if (/iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) return "ios";
  if (/Android/.test(ua)) return "android";
  return "desktop";
}

const noop = () => () => {};

/** The visitor's platform, or null while rendering on the server. */
export function usePlatform(): Platform | null {
  return useSyncExternalStore(noop, detectPlatform, () => null);
}

export function useInstallPrompt() {
  useSyncExternalStore(subscribe, () => version, () => 0);
  const installed = useSyncExternalStore(subscribe, () => installedNow || isStandalone(), () => false);
  return {
    /** True when the browser can show its own install dialog right now. */
    canPrompt: deferred !== null,
    installed,
    /** Opens the browser's install dialog. Resolves true if the person installed. */
    prompt: async () => {
      if (!deferred) return false;
      const e = deferred;
      deferred = null;
      await e.prompt();
      const { outcome } = await e.userChoice;
      notify();
      return outcome === "accepted";
    },
  };
}
