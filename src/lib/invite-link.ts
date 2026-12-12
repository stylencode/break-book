"use client";
import { isSignInWithEmailLink, sendSignInLinkToEmail, signInWithEmailLink } from "firebase/auth";
import { firebaseAuth } from "./firebase";

/** The page an invitee opens. Works on any deployment of the app. */
export const inviteUrl = (email: string) => `${location.origin}/invite?email=${encodeURIComponent(email.trim().toLowerCase())}`;

/**
 * Emails a one-tap sign-in link that lands on the invite page. Firebase sends
 * the email. Needs "Email link (passwordless sign-in)" turned on under
 * Authentication > Sign-in method.
 */
export async function emailInvite(email: string) {
  await sendSignInLinkToEmail(firebaseAuth(), email.trim(), { url: inviteUrl(email), handleCodeInApp: true });
}

/** Finishes signing in when the page was opened from an emailed link. */
export async function finishEmailLink(email: string) {
  const auth = firebaseAuth();
  if (!isSignInWithEmailLink(auth, location.href)) return false;
  await signInWithEmailLink(auth, email, location.href);
  history.replaceState(null, "", `/invite?email=${encodeURIComponent(email)}`);
  return true;
}
