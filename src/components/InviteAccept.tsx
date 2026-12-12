"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { GoogleAuthProvider, onAuthStateChanged, signInWithPopup, signOut, type User } from "firebase/auth";
import { firebaseAuth, firebaseConfigured } from "@/lib/firebase";
import { emailInvite, finishEmailLink } from "@/lib/invite-link";

type State =
  | { status: "loading" }
  | { status: "signed-out" }
  | { status: "wrong-account"; user: User }
  | { status: "accepted"; role: string }
  | { status: "no-invite"; user: User }
  | { status: "error"; text: string };

const button = "flex w-full items-center justify-center rounded-full py-3 font-semibold disabled:opacity-50";

/** Signs the invitee in, then turns their invite into editor access. */
export function InviteAccept() {
  const email = (useSearchParams().get("email") ?? "").toLowerCase();
  const [state, setState] = useState<State>(firebaseConfigured ? { status: "loading" } : { status: "error", text: "Sign-in isn't set up on this site yet." });
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!firebaseConfigured) return;
    let stop = () => {};
    finishEmailLink(email)
      .catch((e: unknown) => setState({ status: "error", text: `That sign-in link didn't work (${String(e).replace("FirebaseError: Firebase: ", "")}). Ask for a new one below.` }))
      .finally(() => {
        stop = onAuthStateChanged(firebaseAuth(), async (user) => {
          if (!user) return setState((s) => (s.status === "error" ? s : { status: "signed-out" }));
          if (email && user.email?.toLowerCase() !== email) return setState({ status: "wrong-account", user });
          setState({ status: "loading" });
          try {
            const { acceptInvite, getRole } = await import("@/lib/admin-db");
            const role = (await getRole(user)) ?? (await acceptInvite(user));
            setState(role ? { status: "accepted", role } : { status: "no-invite", user });
          } catch (e) {
            setState({ status: "error", text: String(e) });
          }
        });
      });
    return () => stop();
  }, [email]);

  async function run(fn: () => Promise<unknown>) {
    setBusy(true);
    try {
      await fn();
    } catch (e) {
      setState({ status: "error", text: String(e).replace("FirebaseError: Firebase: ", "") });
    } finally {
      setBusy(false);
    }
  }

  const heading = (title: string, body: React.ReactNode) => (
    <>
      <h1 className="mt-10 text-[28px] font-bold">{title}</h1>
      <p className="mt-2 text-muted">{body}</p>
    </>
  );

  if (state.status === "loading") return <p className="mt-10 text-muted">Checking your invite…</p>;

  if (state.status === "accepted")
    return (
      <>
        {heading("You're in", `You're now ${state.role === "admin" ? "an admin" : "an editor"} on BreakBook. You'll see an Admin button on the home page whenever you're signed in.`)}
        <Link href="/admin" className={`${button} mt-8 bg-accent text-on-accent`}>Open the admin</Link>
        <Link href="/browse" className={`${button} mt-3 border border-line`}>Go to the app</Link>
      </>
    );

  if (state.status === "wrong-account")
    return (
      <>
        {heading("Different account", <>You&apos;re signed in as {state.user.email}, but this invite is for {email}. Sign out, then sign in as {email}.</>)}
        <button type="button" onClick={() => signOut(firebaseAuth())} className={`${button} mt-8 bg-accent text-on-accent`}>Sign out</button>
      </>
    );

  if (state.status === "no-invite")
    return (
      <>
        {heading(
          "No invite found",
          state.user.emailVerified
            ? `There's no open invite for ${state.user.email}. It may have been cancelled, or already used. Ask an admin to invite you again.`
            : `${state.user.email} isn't confirmed yet, so the invite can't be used. Use the emailed link, or continue with Google.`,
        )}
        {!state.user.emailVerified && email && (
          <button type="button" disabled={busy || sent} onClick={() => run(() => emailInvite(email).then(() => setSent(true)))} className={`${button} mt-8 bg-accent text-on-accent`}>
            {sent ? `Link sent to ${email}` : "Email me a sign-in link"}
          </button>
        )}
        <button type="button" onClick={() => signOut(firebaseAuth())} className={`${button} mt-3 border border-line`}>Sign out</button>
      </>
    );

  return (
    <>
      {heading("You're invited to edit BreakBook", email ? <>Sign in as <strong className="text-ink">{email}</strong> to accept.</> : "Sign in with the email you were invited with.")}
      {state.status === "error" && <p role="alert" className="mt-4 rounded-xl bg-red-500/10 p-3 text-sm">{state.text}</p>}
      <div className="mt-8 grid gap-3">
        <button type="button" disabled={busy} onClick={() => run(() => signInWithPopup(firebaseAuth(), new GoogleAuthProvider().setCustomParameters({ login_hint: email })))} className={`${button} bg-accent text-on-accent`}>
          Continue with Google
        </button>
        {email && (
          <button type="button" disabled={busy || sent} onClick={() => run(() => emailInvite(email).then(() => setSent(true)))} className={`${button} border border-line`}>
            {sent ? `Check ${email} for a sign-in link` : "Email me a sign-in link"}
          </button>
        )}
      </div>
    </>
  );
}
