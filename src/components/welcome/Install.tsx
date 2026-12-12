"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { useInstallPrompt, usePlatform, type Platform } from "@/lib/install-prompt";

const Ico = ({ d, className = "inline size-4 align-[-3px]" }: { d: string; className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
    <path d={d} />
  </svg>
);
const SHARE = "M12 3v12M8 7l4-4 4 4M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7";
const PLUS_SQUARE = "M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM12 8v8M8 12h8";
const DOWNLOAD = "M12 4v11M7 10l5 5 5-5M4 20h16";
const DOTS = "M12 5h.01M12 12h.01M12 19h.01";

export const DownloadIcon = ({ className }: { className?: string }) => <Ico d={DOWNLOAD} className={className} />;

const STEPS: Record<Platform, { label: string; steps: ReactNode[] }> = {
  ios: {
    label: "iPhone & iPad",
    steps: [
      <>Open this page in <b>Safari</b>.</>,
      <>Tap <b>Share</b> <Ico d={SHARE} />. On iOS 26, tap <b>•••</b> at the bottom first, then <b>Share</b>.</>,
      <>Scroll down and tap <b>Add to Home Screen</b> <Ico d={PLUS_SQUARE} /> (it may be under <b>View More</b>).</>,
      <>Keep <b>Open as Web App</b> on and tap <b>Add</b>. BreakBook is on your home screen.</>,
    ],
  },
  android: {
    label: "Android",
    steps: [
      <>Open this page in <b>Chrome</b>.</>,
      <>Tap the yellow <b>Install BreakBook</b> button on this page.</>,
      <>No button? Tap the menu <Ico d={DOTS} /> in the top corner, then <b>Install app</b> or <b>Add to Home screen</b>.</>,
      <>Tap <b>Install</b>. BreakBook lands in your app drawer like any other app.</>,
    ],
  },
  desktop: {
    label: "Computer",
    steps: [
      <>Open this page in <b>Chrome</b> or <b>Edge</b>.</>,
      <>Click the yellow <b>Install BreakBook</b> button on this page.</>,
      <>Or click the install icon <Ico d={DOWNLOAD} /> at the right end of the address bar.</>,
      <>BreakBook opens in its own window and shows up in your Dock, Start menu or Launchpad.</>,
    ],
  },
};

const scrollToInstall = () => document.getElementById("install")?.scrollIntoView({ behavior: "smooth", block: "start" });

/** Opens the browser's install dialog where there is one, and otherwise scrolls to the steps. */
export function InstallButton({ className }: { className: string }) {
  const { canPrompt, installed, prompt } = useInstallPrompt();
  if (installed) {
    return <Link href="/browse" className={className}>Open BreakBook</Link>;
  }
  return (
    <button type="button" className={className} onClick={() => (canPrompt ? void prompt() : scrollToInstall())}>
      <DownloadIcon className="size-5" /> Install BreakBook
    </button>
  );
}

export function InstallSteps() {
  const detected = usePlatform();
  const [picked, setPicked] = useState<Platform | null>(null);
  const platform = picked ?? detected ?? "ios";
  const { canPrompt, installed, prompt } = useInstallPrompt();

  return (
    <>
      <div className="mt-7 flex justify-center">
        {installed ? (
          <Link href="/browse" className="inline-flex items-center gap-2 rounded-full bg-black px-7 py-4 font-display text-xl tracking-wide text-accent uppercase">You&apos;re set. Open BreakBook</Link>
        ) : canPrompt ? (
          <button type="button" onClick={() => void prompt()} className="inline-flex items-center gap-2 rounded-full bg-black px-7 py-4 font-display text-xl tracking-wide text-accent uppercase transition hover:-translate-y-0.5 active:scale-[0.98]">
            <DownloadIcon className="size-5" /> Install BreakBook
          </button>
        ) : (
          <p className="rounded-full bg-black/10 px-5 py-2.5 text-sm font-bold">
            {platform === "ios" ? "Follow the 4 quick steps below in Safari" : "Follow the quick steps below"}
          </p>
        )}
      </div>

      <div className="mx-auto mt-10 max-w-2xl rounded-[28px] bg-[#0a0a0a] p-2 text-white shadow-2xl">
        <div role="tablist" aria-label="Your device" className="grid grid-cols-3 gap-1 rounded-[22px] bg-white/5 p-1">
          {(Object.keys(STEPS) as Platform[]).map((p) => (
            <button
              key={p}
              role="tab"
              type="button"
              aria-selected={p === platform}
              onClick={() => setPicked(p)}
              className={`rounded-[18px] py-2.5 text-xs font-bold transition sm:text-sm ${p === platform ? "bg-accent text-black" : "text-white/60 hover:text-white"}`}
            >
              {STEPS[p].label}
            </button>
          ))}
        </div>
        <ol className="space-y-4 p-5 sm:p-7">
          {STEPS[platform].steps.map((s, i) => (
            <li key={i} className="flex gap-4">
              <span className="grid size-9 shrink-0 place-items-center rounded-full border-2 border-accent font-display text-lg text-accent">{i + 1}</span>
              <span className="pt-1.5 text-[15px] leading-relaxed text-white/85 [&_b]:text-white">{s}</span>
            </li>
          ))}
        </ol>
      </div>
    </>
  );
}

/** People who installed BreakBook before it opened at /browse land here. Send the installed app straight to Browse. */
export function OpenInstalledApp() {
  const router = useRouter();
  const { installed } = useInstallPrompt();
  useEffect(() => {
    if (installed) router.replace("/browse");
  }, [installed, router]);
  return null;
}
