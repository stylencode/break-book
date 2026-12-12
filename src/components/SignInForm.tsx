"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
} from "firebase/auth";
import { firebaseAuth, firebaseConfigured } from "@/lib/firebase";

type Mode = "signin" | "signup";

/** onDone runs after a successful sign-in; by default it goes to the home page. */
export function SignInForm({ onDone }: { onDone?: () => void } = {}) {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function run(action: () => Promise<unknown>, done = onDone ?? (() => router.push("/browse"))) {
    if (!firebaseConfigured) return setMessage("Sign-in isn't set up yet. Add the Firebase keys to .env.local.");
    setBusy(true);
    setMessage(null);
    try {
      await action();
      done();
    } catch (e) {
      setMessage(e instanceof Error ? e.message.replace("Firebase: ", "") : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  }

  const field = "w-full rounded-xl bg-field px-4 py-3 outline-none ring-line placeholder:text-muted focus:ring-2";
  return (
    <div>
      <div role="tablist" className="mb-4 grid grid-cols-2 rounded-full bg-chip p-1 text-sm font-semibold">
        {(["signin", "signup"] as const).map((m) => (
          <button key={m} role="tab" aria-selected={mode === m} type="button" onClick={() => setMode(m)} className={`rounded-full py-2 ${mode === m ? "bg-surface shadow-sm" : "text-muted"}`}>
            {m === "signin" ? "Sign in" : "Create account"}
          </button>
        ))}
      </div>
      <form
        className="grid gap-3"
        onSubmit={(e) => {
          e.preventDefault();
          run(() => (mode === "signin" ? signInWithEmailAndPassword : createUserWithEmailAndPassword)(firebaseAuth(), email, password));
        }}
      >
        <label className="grid gap-1 text-sm font-medium">
          Email
          <input type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className={field} />
        </label>
        <label className="grid gap-1 text-sm font-medium">
          <span className="flex justify-between">
            Password
            {mode === "signin" && (
              <button type="button" className="text-muted underline" onClick={() => email ? run(() => sendPasswordResetEmail(firebaseAuth(), email), () => setMessage("Check your email for a reset link.")) : setMessage("Enter your email first.")}>
                Forgot?
              </button>
            )}
          </span>
          <input type="password" required minLength={6} autoComplete={mode === "signin" ? "current-password" : "new-password"} value={password} onChange={(e) => setPassword(e.target.value)} className={field} />
        </label>
        {message && <p role="status" className="text-sm text-muted">{message}</p>}
        <button type="submit" disabled={busy} className="mt-1 rounded-full bg-accent py-3 font-semibold text-on-accent disabled:opacity-50">
          {mode === "signin" ? "Sign in" : "Create account"}
        </button>
        <button type="button" disabled={busy} onClick={() => run(() => signInWithPopup(firebaseAuth(), new GoogleAuthProvider()))} className="rounded-full border border-line py-3 font-semibold disabled:opacity-50">
          Continue with Google
        </button>
      </form>
    </div>
  );
}
