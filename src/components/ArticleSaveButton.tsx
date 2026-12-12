"use client";
import { useSyncExternalStore } from "react";
import { articleKey, savedStore } from "@/lib/saved";
import { SavedIcon } from "./icons";

export function ArticleSaveButton({ slug, title }: { slug: string; title: string }) {
  const key = articleKey(slug);
  const saved = useSyncExternalStore(savedStore.subscribe, () => savedStore.has(key), () => false);
  return (
    <button type="button" onClick={() => savedStore.toggle(key)} aria-pressed={saved} aria-label={saved ? `Remove ${title} from saved` : `Save ${title}`} className="-m-2 p-2">
      <SavedIcon className="size-[22px]" filled={saved} />
    </button>
  );
}
