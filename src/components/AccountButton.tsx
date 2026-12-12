"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { onAuthStateChanged, signOut, type User } from "firebase/auth";
import { firebaseAuth, firebaseConfigured } from "@/lib/firebase";

/** Remembers per tab whether someone can edit, so the button doesn't flicker between pages. */
const roleKey = (uid: string) => `breakbook-editor-${uid}`;

/**
 * Shows "Sign in" when signed out, or the user's initial with a sign-out menu.
 * Editors also get an Admin button. Accepts a pending editor invite on the way.
 */
export function AccountButton() {
  const [user, setUser] = useState<User | null | undefined>(firebaseConfigured ? undefined : null);
  const [editor, setEditor] = useState(false);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!firebaseConfigured) return;
    return onAuthStateChanged(firebaseAuth(), async (u) => {
      setUser(u);
      if (!u) return setEditor(false);
      if (sessionStorage.getItem(roleKey(u.uid))) return setEditor(true);
      try {
        // Loaded only for signed-in people, so the public pages stay light.
        const { acceptInvite, getRole } = await import("@/lib/admin-db");
        const role = (await getRole(u)) ?? (await acceptInvite(u));
        if (role) sessionStorage.setItem(roleKey(u.uid), "1");
        setEditor(Boolean(role));
      } catch {
        setEditor(false);
      }
    });
  }, []);

  if (user === undefined) return <span className="size-9" />;
  if (!user)
    return (
      <Link href="/sign-in" className="rounded-full bg-accent px-3 py-1.5 text-sm font-semibold text-on-accent">
        Sign in
      </Link>
    );
  const initial = (user.displayName || user.email || "?").charAt(0).toUpperCase();
  return (
    <div className="relative flex items-center gap-2">
      {editor && (
        <Link href="/admin" className="rounded-full bg-accent px-3 py-1.5 text-sm font-semibold text-on-accent">
          Admin
        </Link>
      )}
      <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} aria-label="Account" className="grid size-9 place-items-center rounded-full bg-ink font-semibold text-bg">
        {initial}
      </button>
      {open && (
        <div className="absolute top-full right-0 z-20 mt-2 w-56 rounded-xl border border-line bg-surface p-2 shadow-lg">
          <p className="truncate px-2 py-1 text-sm text-muted">{user.email}</p>
          {editor && (
            <Link href="/admin" className="block rounded-lg px-2 py-2 text-sm font-semibold hover:bg-chip">
              Admin area
            </Link>
          )}
          <button type="button" onClick={() => {
              sessionStorage.removeItem(roleKey(user.uid));
              signOut(firebaseAuth()).then(() => setOpen(false));
            }} className="w-full rounded-lg px-2 py-2 text-left text-sm font-semibold hover:bg-chip">
            Sign out
          </button>
        </div>
      )}
    </div>
  );
}
