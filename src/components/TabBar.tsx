"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BrowseIcon, NotebookIcon, SavedIcon, SearchIcon } from "./icons";

const TABS = [
  { href: "/bb", label: "Browse", Icon: BrowseIcon },
  { href: "/search", label: "Search", Icon: SearchIcon },
  { href: "/saved", label: "Saved", Icon: SavedIcon },
  { href: "/notebook", label: "Notebook", Icon: NotebookIcon },
];

export function TabBar() {
  const path = usePathname();
  const active = (href: string) =>
    href === "/bb" ? path === "/bb" || path.startsWith("/family") || path.startsWith("/moves") || path.startsWith("/learn") || path.startsWith("/history") || path.startsWith("/concepts") : path.startsWith(href);
  return (
    <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-10 md:hidden standalone:block border-t border-line bg-surface pb-[env(safe-area-inset-bottom)]">
      <ul className="mx-auto flex max-w-md">
        {TABS.map(({ href, label, Icon }) => {
          const on = active(href);
          return (
            <li key={href} className="flex-1">
              <Link
                href={href}
                aria-current={on ? "page" : undefined}
                className={`flex flex-col items-center gap-1 pt-3 pb-2 text-[11px] ${on ? "font-bold text-ink" : "font-medium text-muted"}`}
              >
                <Icon className="size-[22px]" />
                {label}
                <span aria-hidden className={`h-[3px] w-5 rounded-full ${on ? "bg-accent" : "bg-transparent"}`} />
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
