import Link from "next/link";
import { AccountButton } from "./AccountButton";
import { NotebookIcon, SavedIcon, SearchIcon } from "./icons";
import { Logo } from "./Logo";
import { ThemeToggle } from "./ThemeToggle";

const NAV = [
  { href: "/bb", label: "Moves" },
  { href: "/concepts", label: "Concepts" },
  { href: "/history", label: "History" },
];

const TOOLS = [
  { href: "/search", label: "Search", Icon: SearchIcon },
  { href: "/saved", label: "Saved", Icon: SavedIcon },
  { href: "/notebook", label: "Notebook", Icon: NotebookIcon },
];

/**
 * The site header for wide browser windows, in place of the bottom tab bar.
 * Phones and the installed app keep the tab bar.
 */
export function SiteHeader() {
  return (
    <header className="sticky top-0 z-20 hidden border-b border-line bg-bg/90 backdrop-blur-md md:block standalone:hidden">
      <div className="mx-auto flex h-16 max-w-5xl items-center gap-8 px-6">
        <Link href="/" aria-label="BreakBook home"><Logo /></Link>
        <nav aria-label="Sections" className="flex items-center gap-1">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} className="rounded-full px-3 py-2 text-sm font-semibold text-muted hover:bg-chip hover:text-ink">{n.label}</Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-1">
          {TOOLS.map(({ href, label, Icon }) => (
            <Link key={href} href={href} aria-label={label} title={label} className="rounded-full p-2 text-muted hover:bg-chip hover:text-ink">
              <Icon className="size-5" />
            </Link>
          ))}
          <ThemeToggle />
          <span className="ml-2 flex items-center gap-2">
            <Link href="/#install" className="rounded-full border border-line px-3 py-1.5 text-sm font-semibold hover:border-ink">Get the app</Link>
            <AccountButton />
          </span>
        </div>
      </div>
    </header>
  );
}
