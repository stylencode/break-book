"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { createContext, use, useEffect, useState, type ReactNode } from "react";
import { onAuthStateChanged, signOut, type User } from "firebase/auth";
import { firebaseAuth, firebaseConfigured } from "@/lib/firebase";
import { DatabaseUnreachable, getRole, type Role } from "@/lib/admin-db";
import { Logo } from "@/components/Logo";
import { ThemeToggle } from "@/components/ThemeToggle";
import { SignInForm } from "@/components/SignInForm";

type Session = { user: User; role: Exclude<Role, null> };
const AdminContext = createContext<Session | null>(null);

/** The signed-in editor. Only usable inside the admin area. */
export function useAdmin(): Session {
  const session = use(AdminContext);
  if (!session) throw new Error("useAdmin must be used inside AdminShell");
  return session;
}

type State = { status: "loading" } | { status: "signed-out" } | { status: "no-role"; user: User } | { status: "no-database"; user: User } | { status: "ok"; session: Session };

const NAV = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/moves", label: "Moves" },
  { href: "/admin/articles", label: "Articles" },
  { href: "/admin/import", label: "Import" },
];

export function AdminShell({ children }: { children: ReactNode }) {
  const [state, setState] = useState<State>(firebaseConfigured ? { status: "loading" } : { status: "signed-out" });
  const pathname = usePathname();

  useEffect(() => {
    if (!firebaseConfigured) return;
    return onAuthStateChanged(firebaseAuth(), async (user) => {
      if (!user) return setState({ status: "signed-out" });
      setState({ status: "loading" });
      try {
        const role = await getRole(user);
        setState(role ? { status: "ok", session: { user, role } } : { status: "no-role", user });
      } catch (e) {
        if (!(e instanceof DatabaseUnreachable)) throw e;
        setState({ status: "no-database", user });
      }
    });
  }, []);

  if (state.status === "loading") return <Centered><p className="text-muted">Checking your access…</p></Centered>;

  if (state.status === "signed-out")
    return (
      <Centered>
        <div className="mb-6 text-center">
          <Logo size="large" />
          <p className="mt-2 text-sm font-semibold tracking-widest text-muted uppercase">Editor sign-in</p>
        </div>
        <SignInForm onDone={() => {}} />
      </Centered>
    );

  if (state.status === "no-database")
    return (
      <Centered>
        <Logo />
        <h1 className="mt-6 font-display text-3xl uppercase">The database isn&apos;t set up yet</h1>
        <p className="mt-2 text-muted">Signed in as {state.user.email}, but Firestore didn&apos;t answer. In the Firebase console:</p>
        <ol className="mt-3 list-decimal space-y-1 pl-5 text-sm">
          <li>Open Firestore Database and click Create database (production mode).</li>
          <li>On the Rules tab, paste the contents of <code className="rounded bg-chip px-1">firestore.rules</code> and publish.</li>
          <li>Add a document to the <code className="rounded bg-chip px-1">editors</code> collection with this ID and a field <code className="rounded bg-chip px-1">role</code> set to <code className="rounded bg-chip px-1">admin</code>:</li>
        </ol>
        <p className="mt-3 rounded-xl bg-chip p-3 font-mono text-sm break-all select-all">{state.user.uid}</p>
        <div className="mt-6 flex gap-3">
          <button type="button" onClick={() => location.reload()} className="rounded-full bg-accent px-4 py-2 font-semibold text-on-accent">Reload</button>
          <button type="button" onClick={() => signOut(firebaseAuth())} className="rounded-full border border-line px-4 py-2 font-semibold">Sign out</button>
        </div>
      </Centered>
    );

  if (state.status === "no-role")
    return (
      <Centered>
        <Logo />
        <h1 className="mt-6 font-display text-3xl uppercase">You&apos;re not an editor yet</h1>
        <p className="mt-2 text-muted">
          Signed in as {state.user.email}. To give this account editor access, open the Firebase console, go to Firestore,
          and add a document to the <code className="rounded bg-chip px-1">editors</code> collection with this ID:
        </p>
        <p className="mt-3 rounded-xl bg-chip p-3 font-mono text-sm break-all select-all">{state.user.uid}</p>
        <p className="mt-2 text-sm text-muted">
          Give it one field, <code className="rounded bg-chip px-1">role</code>, set to <code className="rounded bg-chip px-1">admin</code> or{" "}
          <code className="rounded bg-chip px-1">editor</code>. Then reload this page.
        </p>
        <div className="mt-6 flex gap-3">
          <button type="button" onClick={() => location.reload()} className="rounded-full bg-accent px-4 py-2 font-semibold text-on-accent">Reload</button>
          <button type="button" onClick={() => signOut(firebaseAuth())} className="rounded-full border border-line px-4 py-2 font-semibold">Sign out</button>
        </div>
      </Centered>
    );

  const { session } = state;
  return (
    <AdminContext value={session}>
      <header className="sticky top-0 z-20 border-b border-line bg-bg/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-2 px-5 py-3">
          <Link href="/admin" className="flex items-center gap-2">
            <Logo />
            <span className="rounded bg-ink px-1.5 py-0.5 text-xs font-bold tracking-wider text-bg uppercase">Admin</span>
          </Link>
          <nav className="order-last flex w-full gap-1 overflow-x-auto text-sm font-semibold sm:order-none sm:w-auto">
            {NAV.map((n) => {
              const active = n.href === "/admin" ? pathname === "/admin" : pathname.startsWith(n.href);
              return (
                <Link key={n.href} href={n.href} className={`rounded-full px-3 py-1.5 ${active ? "bg-ink text-bg" : "text-muted hover:bg-chip"}`}>
                  {n.label}
                </Link>
              );
            })}
          </nav>
          <div className="ml-auto flex items-center gap-2 text-sm">
            <Link href="/" className="rounded-full px-3 py-1.5 font-semibold text-muted hover:bg-chip">View site</Link>
            <ThemeToggle />
            <button type="button" onClick={() => signOut(firebaseAuth())} title={session.user.email ?? ""} className="rounded-full border border-line px-3 py-1.5 font-semibold">
              Sign out
            </button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-5 py-6">{children}</main>
    </AdminContext>
  );
}

function Centered({ children }: { children: ReactNode }) {
  return <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col justify-center px-6 py-10">{children}</main>;
}

export function AdminTitle({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
      <h1 className="font-display text-4xl uppercase">{children}</h1>
      {action}
    </div>
  );
}
