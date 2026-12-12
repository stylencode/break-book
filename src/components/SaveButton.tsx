"use client";
import { useSyncExternalStore } from "react";
import { SavedIcon } from "./icons";
import { savedStore } from "@/lib/saved";

/** Bookmark toggle used on move rows and in the move page header. */
export function SaveButton({ slug, name, size = "md" }: { slug: string; name: string; size?: "sm" | "md" }) {
  const saved = useSyncExternalStore(savedStore.subscribe, () => savedStore.has(slug), () => false);
  return (
    <button
      type="button"
      onClick={() => savedStore.toggle(slug)}
      aria-pressed={saved}
      aria-label={saved ? `Remove ${name} from saved` : `Save ${name}`}
      className="-m-2 grid shrink-0 place-items-center p-2 text-muted hover:text-ink"
    >
      <SavedIcon className={size === "sm" ? "size-5" : "size-[22px] text-ink"} filled={saved} />
    </button>
  );
}
