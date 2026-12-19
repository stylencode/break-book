import Link from "next/link";
import { FAMILIES, familySlug } from "@/lib/types";
import { Logo } from "./Logo";

/** Footer for wide browser windows: every section in one place, for visitors and search engines. */
export function SiteFooter() {
  return (
    <footer className="mt-16 hidden border-t border-line md:block standalone:hidden">
      <div className="mx-auto flex max-w-5xl items-start justify-between gap-10 px-6 py-10 text-sm">
        <div className="max-w-xs">
          <Logo />
          <p className="mt-3 text-muted">The breaking reference: moves, concepts and history. Free to read, and it installs on your phone.</p>
        </div>
        <nav aria-label="Moves by family" className="flex gap-12">
          <div>
            <p className="text-xs font-bold tracking-[1.2px] text-muted uppercase">Moves</p>
            <ul className="mt-3 grid gap-2">
              {FAMILIES.map((f) => <li key={f}><Link href={`/family/${familySlug(f)}`} className="font-semibold hover:underline">{f}</Link></li>)}
            </ul>
          </div>
          <div>
            <p className="text-xs font-bold tracking-[1.2px] text-muted uppercase">Learn</p>
            <ul className="mt-3 grid gap-2">
              <li><Link href="/concepts" className="font-semibold hover:underline">Concepts</Link></li>
              <li><Link href="/history" className="font-semibold hover:underline">History</Link></li>
              <li><Link href="/search" className="font-semibold hover:underline">Search</Link></li>
            </ul>
          </div>
          <div>
            <p className="text-xs font-bold tracking-[1.2px] text-muted uppercase">Yours</p>
            <ul className="mt-3 grid gap-2">
              <li><Link href="/saved" className="font-semibold hover:underline">Saved</Link></li>
              <li><Link href="/notebook" className="font-semibold hover:underline">Notebook</Link></li>
              <li><Link href="/#install" className="font-semibold hover:underline">Get the app</Link></li>
            </ul>
          </div>
        </nav>
      </div>
    </footer>
  );
}
