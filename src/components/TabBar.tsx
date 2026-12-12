"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BrowseIcon, NotebookIcon, SavedIcon, SearchIcon } from "./icons";

const TABS = [
  { href: "/", label: "Browse", Icon: BrowseIcon },
  { href: "/search", label: "Search", Icon: SearchIcon },
  { href: "/saved", label: "Saved", Icon: SavedIcon },
  { href: "/notebook", label: "Notebook", Icon: NotebookIcon },
];

export function TabBar() {
  const path = usePathname();
  const active = (href: string) =>
    href === "/" ? path === "/" || path.startsWith("/family") || path.startsWith("/moves") || path.startsWith("/learn") : path.startsWith(href);
  return (
    <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-10 border-t border-line bg-surface pb-[env(safe-area-inset-bottom)]">
      <ul className="mx-auto flex max-w-md">
        {TABS.map(({ href, label, Icon }) => (
          <li key={href} className="flex-1">
            <Link
              href={href}
              aria-current={active(href) ? "page" : undefined}
              className={`flex flex-col items-center gap-1 py-2.5 text-[11px] font-semibold ${active(href) ? "text-ink" : "text-muted"}`}
            >
              <span className={`rounded-full px-4 py-1 ${active(href) ? "bg-accent text-on-accent" : ""}`}>
                <Icon className="size-5" />
              </span>
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
