"use client";
// Firestore access for the admin area. Only admin pages import this, so the
// public site doesn't load the Firestore SDK.
import {
  collection,
  connectFirestoreEmulator,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  getFirestore,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  type Firestore,
} from "firebase/firestore";
import type { User } from "firebase/auth";
import { getApp } from "firebase/app";
import { firebaseAuth, usingEmulators } from "./firebase";
import { normalizeMove } from "./move-fields";
import { normalizeArticle, type Article } from "./article-fields";
import type { Move } from "./types";

export type Role = "admin" | "editor" | null;

let firestore: Firestore | undefined;

function db(): Firestore {
  if (firestore) return firestore;
  firebaseAuth(); // initializes the app
  firestore = getFirestore(getApp());
  if (usingEmulators) connectFirestoreEmulator(firestore, "127.0.0.1", 8080);
  return firestore;
}

export class DatabaseUnreachable extends Error {}

/**
 * Editor if the user has a custom claim or a document at /editors/{uid}.
 * Throws DatabaseUnreachable when Firestore doesn't answer, which is what
 * happens before the database is created in the Firebase console.
 */
export async function getRole(user: User): Promise<Role> {
  const { claims } = await user.getIdTokenResult();
  if (claims.admin) return "admin";
  const timeout = new Promise<never>((_, reject) => setTimeout(() => reject(new DatabaseUnreachable("timeout")), 8000));
  try {
    const snap = await Promise.race([getDoc(doc(db(), "editors", user.uid)), timeout]);
    if (snap.exists()) return snap.data().role === "admin" ? "admin" : "editor";
  } catch (e) {
    // permission-denied means the database is there but this person isn't an editor.
    if (!(e instanceof Error && "code" in e && e.code === "permission-denied")) throw new DatabaseUnreachable(String(e));
  }
  return claims.editor ? "editor" : null;
}

export type Stamped = { updatedAt?: Date; updatedBy?: string };

export async function listMoves(): Promise<(Move & Stamped)[]> {
  const snap = await getDocs(collection(db(), "moves"));
  return snap.docs
    .map((d) => ({ ...normalizeMove({ ...d.data(), slug: d.id }), updatedAt: d.data().updatedAt?.toDate?.(), updatedBy: d.data().updatedByEmail }))
    .sort((a, b) => a.name.localeCompare(b.name));
}

export async function getMoveDoc(slug: string): Promise<Move | null> {
  const snap = await getDoc(doc(db(), "moves", slug));
  return snap.exists() ? normalizeMove({ ...snap.data(), slug: snap.id }) : null;
}

export async function listArticles(): Promise<(Article & Stamped)[]> {
  const snap = await getDocs(collection(db(), "articles"));
  return snap.docs
    .map((d) => ({ ...normalizeArticle({ ...d.data(), slug: d.id }), updatedAt: d.data().updatedAt?.toDate?.(), updatedBy: d.data().updatedByEmail }))
    .sort((a, b) => a.type.localeCompare(b.type) || a.order - b.order);
}

export async function getArticleDoc(slug: string): Promise<Article | null> {
  const snap = await getDoc(doc(db(), "articles", slug));
  return snap.exists() ? normalizeArticle({ ...snap.data(), slug: snap.id }) : null;
}

type Kind = "moves" | "articles";

/**
 * Saves documents and a revision for each, in batches of up to 200
 * (each save is two writes; Firestore allows 500 per batch).
 */
export async function saveDocs(kind: Kind, items: (Move | Article)[], user: User, note: string) {
  for (let i = 0; i < items.length; i += 200) {
    const batch = writeBatch(db());
    for (const item of items.slice(i, i + 200)) {
      const data = { ...item, updatedAt: serverTimestamp(), updatedBy: user.uid, updatedByEmail: user.email ?? "" };
      batch.set(doc(db(), kind, item.slug), data);
      batch.set(doc(collection(db(), "revisions")), {
        collection: kind,
        docId: item.slug,
        editor: user.uid,
        editorEmail: user.email ?? "",
        note,
        at: serverTimestamp(),
        data: item,
      });
    }
    // Marks the database as the site's source, so the public site stops using the repo files.
    batch.set(doc(db(), "site", "content"), { updatedAt: serverTimestamp() });
    await batch.commit();
  }
}

/** Sets the status of many entries at once, keeping everything else. */
export async function setStatus<T extends Move | Article>(kind: Kind, items: (T & Stamped)[], status: Move["status"], user: User) {
  const plain = items.map((item) => {
    const copy: Record<string, unknown> = { ...item, status };
    delete copy.updatedAt;
    delete copy.updatedBy;
    return copy as unknown as Move | Article;
  });
  await saveDocs(kind, plain, user, `Set to ${status}`);
}

export async function docExists(kind: Kind, slug: string) {
  return (await getDoc(doc(db(), kind, slug))).exists();
}

export type Revision = { id: string; note: string; editorEmail: string; at?: Date; data: Record<string, unknown> };

/** The latest saves of one entry, newest first. */
export async function listRevisions(kind: Kind, slug: string, max = 6): Promise<Revision[]> {
  const q = query(collection(db(), "revisions"), where("collection", "==", kind), where("docId", "==", slug));
  const snap = await getDocs(q);
  return snap.docs
    .map((d) => ({ id: d.id, note: d.data().note ?? "", editorEmail: d.data().editorEmail ?? "", at: d.data().at?.toDate?.(), data: d.data().data ?? {} }))
    .sort((a, b) => +(b.at ?? 0) - +(a.at ?? 0))
    .slice(0, max);
}

/** Deletes an entry (admins only), keeping a final revision so it can be brought back. */
export async function deleteEntry(kind: Kind, item: Move | Article, user: User) {
  const batch = writeBatch(db());
  batch.set(doc(collection(db(), "revisions")), {
    collection: kind,
    docId: item.slug,
    editor: user.uid,
    editorEmail: user.email ?? "",
    note: "Deleted",
    at: serverTimestamp(),
    data: item,
  });
  batch.delete(doc(db(), kind, item.slug));
  batch.set(doc(db(), "site", "content"), { updatedAt: serverTimestamp() });
  await batch.commit();
}

// ---- Team: editors and invites ----

export type Editor = { uid: string; email: string; role: "admin" | "editor"; addedAt?: Date };
export type Invite = { email: string; role: "admin" | "editor"; invitedByEmail: string; createdAt?: Date };

export const inviteId = (email: string) => email.trim().toLowerCase();

export async function listTeam(): Promise<{ editors: Editor[]; invites: Invite[] }> {
  const [e, i] = await Promise.all([getDocs(collection(db(), "editors")), getDocs(collection(db(), "invites"))]);
  return {
    editors: e.docs
      .map((d) => ({ uid: d.id, email: d.data().email ?? "", role: d.data().role === "admin" ? ("admin" as const) : ("editor" as const), addedAt: d.data().addedAt?.toDate?.() }))
      .sort((a, b) => a.email.localeCompare(b.email)),
    invites: i.docs
      .map((d) => ({ email: d.id, role: d.data().role === "admin" ? ("admin" as const) : ("editor" as const), invitedByEmail: d.data().invitedByEmail ?? "", createdAt: d.data().createdAt?.toDate?.() }))
      .sort((a, b) => a.email.localeCompare(b.email)),
  };
}

export async function createInvite(email: string, role: Invite["role"], user: User) {
  const id = inviteId(email);
  await setDoc(doc(db(), "invites", id), { email: id, role, invitedBy: user.uid, invitedByEmail: user.email ?? "", createdAt: serverTimestamp() });
}

export async function revokeInvite(email: string) {
  await deleteDoc(doc(db(), "invites", inviteId(email)));
}

export async function setEditorRole(uid: string, role: Editor["role"]) {
  await updateDoc(doc(db(), "editors", uid), { role });
}

export async function removeEditor(uid: string) {
  await deleteDoc(doc(db(), "editors", uid));
}

/**
 * If someone invited this person's (verified) email, makes them an editor and
 * clears the invite. Returns the new role, or null when there's no invite.
 */
export async function acceptInvite(user: User): Promise<Role> {
  if (!user.email || !user.emailVerified) return null;
  const ref = doc(db(), "invites", inviteId(user.email));
  let invite;
  try {
    invite = await getDoc(ref);
  } catch {
    return null;
  }
  if (!invite.exists()) return null;
  const role = invite.data().role === "admin" ? "admin" : "editor";
  const batch = writeBatch(db());
  batch.set(doc(db(), "editors", user.uid), { role, email: user.email, invitedBy: invite.data().invitedBy ?? "", addedAt: serverTimestamp() });
  batch.delete(ref);
  await batch.commit();
  return role;
}

/** Fills in the email on an editor document made by hand in the console. */
export async function rememberEditorEmail(user: User) {
  try {
    const snap = await getDoc(doc(db(), "editors", user.uid));
    if (snap.exists() && !snap.data().email && user.email) await updateDoc(snap.ref, { email: user.email });
  } catch {
    // Older rules don't allow this. It's only cosmetic, so ignore.
  }
}
