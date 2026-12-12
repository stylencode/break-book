"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { createContext, use, useEffect, useState, type ComponentType, type ReactNode } from "react";
import { onAuthStateChanged, signOut, type User } from "firebase/auth";
import { firebaseAuth, firebaseConfigured } from "@/lib/firebase";
import { acceptInvite, DatabaseUnreachable, getRole, rememberEditorEmail, type Role } from "@/lib/admin-db";
import { Logo } from "@/components/Logo";
import { SignInForm } from "@/components/SignInForm";
import { ExternalIcon, FileIcon, HomeIcon, ImageIcon, PersonIcon, TagIcon, UsersIcon } from "@/components/icons";
import { PrimaryButton, SecondaryButton } from "./ui";

type Session = { user: User; role: Exclude<Role, null> };
const AdminContext = createContext<Session | null>(null);

/** The signed-in editor. Only usable inside the admin area. */
export function useAdmin(): Session {
  const session = use(AdminContext);
  if (!session) throw new Error("useAdmin must be used inside AdminShell");
  return session;
}

type State = { status: "loading" } | { status: "signed-out" } | { status: "no-role"; user: User } | { status: "no-database"; user: User } | { status: "ok"; session: Session };

type NavItem = { href: string; label: string; icon: ComponentType<{ className?: string }>; match?: string[] };
const CONTENT: NavItem[] = [
  { href: "/admin", label: "Dashboard", icon: HomeIcon },
  { href: "/admin/moves", label: "Moves", icon: PersonIcon, match: ["/admin/moves", "/admin/import"] },
  { href: "/admin/articles", label: "Concepts & history", icon: FileIcon },
  { href: "/admin/media", label: "Media library", icon: ImageIcon },
  { href: "/admin/families", label: "Families & tags", icon: TagIcon },
];
const TEAM: NavItem[] = [{ href: "/admin/editors", label: "Editors", icon: UsersIcon }];

export function AdminShell({ children }: { children: ReactNode }) {
  const [state, setState] = useState<State>(firebaseConfigured ? { status: "loading" } : { status: "signed-out" });
  const pathname = usePathname();

  useEffect(() => {
    if (!firebaseConfigured) return;
    return onAuthStateChanged(firebaseAuth(), async (user) => {
      if (!user) return setState({ status: "signed-out" });
      setState({ status: "loading" });
      try {
        const role = (await getRole(user)) ?? (await acceptInvite(user));
        if (role) rememberEditorEmail(user);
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
        <div className="mb-8 flex items-center gap-2.5">
          <Logo />
          <AdminTag />
        </div>
        <h1 className="mb-1 text-[28px] font-bold">Editor sign-in</h1>
        <p className="mb-6 text-sm text-muted">Sign in with the account you were invited with.</p>
        <SignInForm onDone={() => {}} />
      </Centered>
    );

  if (state.status === "no-database")
    return (
      <Centered>
        <Logo />
        <h1 className="mt-8 text-[28px] font-bold">The database isn&apos;t set up yet</h1>
        <p className="mt-2 text-muted">Signed in as {state.user.email}, but Firestore didn&apos;t answer. In the Firebase console:</p>
        <ol className="mt-3 list-decimal space-y-1 pl-5 text-sm">
          <li>Open Firestore Database and click Create database (production mode).</li>
          <li>On the Rules tab, paste the contents of <code className="rounded bg-chip px-1">firestore.rules</code> and publish.</li>
          <li>Add a document to the <code className="rounded bg-chip px-1">editors</code> collection with this ID and a field <code className="rounded bg-chip px-1">role</code> set to <code className="rounded bg-chip px-1">admin</code>:</li>
        </ol>
        <p className="mt-3 rounded-[10px] bg-chip p-3 font-mono text-sm break-all select-all">{state.user.uid}</p>
        <div className="mt-6 flex gap-3">
          <PrimaryButton onClick={() => location.reload()}>Reload</PrimaryButton>
          <SecondaryButton onClick={() => signOut(firebaseAuth())}>Sign out</SecondaryButton>
        </div>
      </Centered>
    );

  if (state.status === "no-role")
    return (
      <Centered>
        <Logo />
        <h1 className="mt-8 text-[28px] font-bold">You&apos;re not an editor yet</h1>
        <p className="mt-2 text-muted">
          Signed in as {state.user.email}. Ask an admin to invite this email from the Editors page, then open the invite link they send you.
        </p>
        {!state.user.emailVerified && (
          <p className="mt-3 text-sm text-muted">
            Invites only work once your email is confirmed. Sign in with Google, or use the link in the invite email.
          </p>
        )}
        <details className="mt-4 text-sm text-muted">
          <summary className="cursor-pointer font-semibold text-ink">Setting up the first admin?</summary>
          <p className="mt-2">
            In the Firebase console, add a document to the <code className="rounded bg-chip px-1">editors</code> collection with this ID and a field{" "}
            <code className="rounded bg-chip px-1">role</code> set to <code className="rounded bg-chip px-1">admin</code>:
          </p>
          <p className="mt-2 rounded-[10px] bg-chip p-3 font-mono break-all select-all">{state.user.uid}</p>
        </details>
        <div className="mt-6 flex gap-3">
          <PrimaryButton onClick={() => location.reload()}>Reload</PrimaryButton>
          <SecondaryButton onClick={() => signOut(firebaseAuth())}>Sign out</SecondaryButton>
        </div>
      </Centered>
    );

  const { session } = state;
  const isActive = (n: NavItem) => (n.href === "/admin" ? pathname === "/admin" : (n.match ?? [n.href]).some((m) => pathname.startsWith(m)));
  const link = (n: NavItem) => (
    <Link
      key={n.href}
      href={n.href}
      aria-current={isActive(n) ? "page" : undefined}
      className={`flex shrink-0 items-center gap-3 rounded-[10px] px-2.5 py-2.5 text-[15px] ${isActive(n) ? "bg-surface font-bold shadow-[0_1px_3px_rgba(0,0,0,0.08)]" : "hover:bg-chip"}`}
    >
      <n.icon className="size-[18px] shrink-0" />
      {n.label}
    </Link>
  );
  return (
    <AdminContext value={session}>
      <div className="min-h-dvh lg:flex">
        <aside className="border-b border-line bg-field lg:sticky lg:top-0 lg:flex lg:h-dvh lg:w-[248px] lg:shrink-0 lg:flex-col lg:border-r lg:border-b-0">
          <div className="flex items-center gap-2.5 px-6 pt-6 pb-4 lg:pb-7">
            <Link href="/admin" aria-label="Admin home"><Logo /></Link>
            <AdminTag />
          </div>
          <nav aria-label="Admin" className="flex gap-1 overflow-x-auto px-4 pb-3 lg:block lg:flex-1 lg:overflow-visible lg:pb-0">
            <p className="hidden px-0 pb-2 text-[11px] font-bold tracking-[1.2px] text-muted uppercase lg:block">Content</p>
            {CONTENT.map(link)}
            <p className="hidden pt-6 pb-2 text-[11px] font-bold tracking-[1.2px] text-muted uppercase lg:block">Team</p>
            {TEAM.map(link)}
          </nav>
          <div className="hidden gap-1 px-4 pb-6 lg:grid">
            <Link href="/browse" target="_blank" className="flex items-center gap-3 rounded-[10px] px-2.5 py-2 text-sm hover:bg-chip">
              <ExternalIcon className="size-4" /> View live app
            </Link>
            <button type="button" onClick={() => signOut(firebaseAuth())} className="flex items-center gap-3 truncate rounded-[10px] px-2.5 py-2 text-left text-sm text-muted hover:bg-chip">
              <span className="grid size-5 shrink-0 place-items-center rounded-full bg-ink text-[10px] font-bold text-bg">{(session.user.email ?? "?")[0].toUpperCase()}</span>
              <span className="truncate">Sign out {session.user.email}</span>
            </button>
          </div>
        </aside>
        <main className="min-w-0 flex-1 px-5 pt-6 pb-16 sm:px-10 lg:pt-9">{children}</main>
      </div>
    </AdminContext>
  );
}

function AdminTag() {
  return <span className="rounded-full bg-ink px-2 py-0.5 text-[10px] font-bold tracking-[1px] text-bg uppercase">Admin</span>;
}

function Centered({ children }: { children: ReactNode }) {
  return <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col justify-center px-6 py-10">{children}</main>;
}
