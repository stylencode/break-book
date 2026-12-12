"use client";
import { useState } from "react";
import { createInvite, listTeam, removeEditor, revokeInvite, setEditorRole, type Editor } from "@/lib/admin-db";
import { emailInvite, inviteUrl } from "@/lib/invite-link";
import { MailIcon } from "@/components/icons";
import { useAdmin } from "./AdminShell";
import { useLoad } from "./useLoad";
import { AdminHeader, Card, edited, errorText, ErrorNote, filterClass, inputClass, PrimaryButton, RowMenu, tableWrap, tdClass, thClass } from "./ui";

const ROLE_INFO = {
  editor: "Can add and edit moves and articles, and publish them.",
  admin: "Everything editors can do, plus deleting content and managing editors.",
};

export function EditorsPanel() {
  const { role } = useAdmin();
  if (role !== "admin")
    return (
      <>
        <AdminHeader crumbs={["Team", "Editors"]} title="Editors" />
        <p className="rounded-[14px] border border-line bg-surface p-5 text-sm text-muted">Only admins can invite people and change roles. Ask an admin if someone needs access.</p>
      </>
    );
  return <Team />;
}

function Team() {
  const { user } = useAdmin();
  const { data, error, loading, reload } = useLoad(listTeam);
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<Editor["role"]>("editor");
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<{ kind: "ok" | "error"; text: string; link?: string } | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  async function act(fn: () => Promise<unknown>) {
    setActionError(null);
    try {
      await fn();
      reload();
    } catch (e) {
      setActionError(errorText(e));
    }
  }

  async function invite() {
    const address = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address)) return setNote({ kind: "error", text: "Enter a full email address." });
    if (data?.editors.some((e) => e.email.toLowerCase() === address)) return setNote({ kind: "error", text: `${address} is already an editor.` });
    setBusy(true);
    setNote(null);
    try {
      await createInvite(address, role, user);
      try {
        await emailInvite(address);
        setNote({ kind: "ok", text: `Invite sent to ${address}. They'll get an email with a sign-in link.`, link: inviteUrl(address) });
      } catch (e) {
        const off = /operation-not-allowed/.test(String(e));
        setNote({
          kind: "ok",
          text: off
            ? `Invite saved, but Firebase didn't send the email because Email link sign-in is off. Send ${address} this link yourself, or turn it on in Firebase.`
            : `Invite saved, but the email didn't go out (${errorText(e)}). Send ${address} this link yourself:`,
          link: inviteUrl(address),
        });
      }
      setEmail("");
      reload();
    } catch (e) {
      setNote({ kind: "error", text: errorText(e) });
    } finally {
      setBusy(false);
    }
  }

  const editors = data?.editors ?? [];
  const invites = data?.invites ?? [];
  return (
    <>
      <AdminHeader crumbs={["Team", "Editors"]} title="Editors" subtitle="People who can sign in to this admin. Invited people see an Admin button in the app once they accept." />
      {error && <ErrorNote error={error} />}
      {actionError && <ErrorNote error={actionError} />}

      <Card title="Invite someone" subtitle="They'll get an email with a link. When they open it and sign in, they become an editor.">
        <form onSubmit={(e) => { e.preventDefault(); invite(); }} className="flex flex-wrap items-end gap-3">
          <label className="grid min-w-64 flex-1 gap-1.5">
            <span className="text-[13px] font-semibold">Email</span>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@example.com" className={inputClass} />
          </label>
          <label className="grid gap-1.5">
            <span className="text-[13px] font-semibold">Role</span>
            <select value={role} onChange={(e) => setRole(e.target.value as Editor["role"])} className={`${filterClass} min-w-36`}>
              <option value="editor">Editor</option>
              <option value="admin">Admin</option>
            </select>
          </label>
          <PrimaryButton type="submit" disabled={busy}><MailIcon className="size-4" /> {busy ? "Sending…" : "Send invite"}</PrimaryButton>
        </form>
        <p className="text-xs text-muted">{ROLE_INFO[role]}</p>
        {note && (
          <div role="status" className={`rounded-[10px] p-3 text-[13px] ${note.kind === "error" ? "bg-red-500/10 text-red-700 dark:text-red-300" : "bg-field"}`}>
            <p>{note.text}</p>
            {note.link && <CopyLink link={note.link} />}
          </div>
        )}
      </Card>

      <h2 className="mt-10 mb-3 text-[17px] font-bold">Team</h2>
      {loading ? (
        <p className="text-sm text-muted">Loading…</p>
      ) : (
        <div className={tableWrap}>
          <table className="w-full text-left text-sm">
            <thead className="border-b border-line bg-field">
              <tr>
                <th className={thClass}>Person</th>
                <th className={thClass}>Role</th>
                <th className={thClass}>Status</th>
                <th className={thClass}>Since</th>
                <th className="w-12"><span className="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {editors.map((e) => {
                const me = e.uid === user.uid;
                return (
                  <tr key={e.uid}>
                    <td className={tdClass}>
                      <span className="flex items-center gap-3">
                        <Avatar email={e.email} />
                        <span>
                          <span className="block font-bold">{e.email || "Added in the console"}{me && <span className="font-normal text-muted"> (you)</span>}</span>
                          {!e.email && <span className="block font-mono text-xs text-muted">{e.uid}</span>}
                        </span>
                      </span>
                    </td>
                    <td className={tdClass}>
                      {me ? (
                        <span className="capitalize">{e.role}</span>
                      ) : (
                        <select value={e.role} aria-label={`Role for ${e.email || e.uid}`} onChange={(ev) => act(() => setEditorRole(e.uid, ev.target.value as Editor["role"]))} className="rounded-lg border border-line bg-surface px-2 py-1.5 text-sm">
                          <option value="editor">Editor</option>
                          <option value="admin">Admin</option>
                        </select>
                      )}
                    </td>
                    <td className={tdClass}><span className="inline-flex items-center gap-1.5 rounded-full bg-[#dcfce7] px-2.5 py-1 text-xs font-semibold text-[#166534] dark:bg-[#14532d] dark:text-[#bbf7d0]">Active</span></td>
                    <td className={`${tdClass} text-muted`}>{edited(e.addedAt)}</td>
                    <td className="pr-3 text-right">
                      {!me && <RowMenu label={e.email || e.uid} items={[{ label: "Remove access", danger: true, onClick: () => act(() => removeEditor(e.uid)) }]} />}
                    </td>
                  </tr>
                );
              })}
              {invites.map((i) => (
                <tr key={i.email}>
                  <td className={tdClass}>
                    <span className="flex items-center gap-3">
                      <Avatar email={i.email} pending />
                      <span>
                        <span className="block font-bold">{i.email}</span>
                        <span className="block text-xs text-muted">Invited by {i.invitedByEmail === user.email ? "you" : i.invitedByEmail}</span>
                      </span>
                    </span>
                  </td>
                  <td className={`${tdClass} capitalize`}>{i.role}</td>
                  <td className={tdClass}><span className="inline-flex rounded-full bg-[#fef3c7] px-2.5 py-1 text-xs font-semibold text-[#92400e] dark:bg-[#78350f] dark:text-[#fde68a]">Invited</span></td>
                  <td className={`${tdClass} text-muted`}>{edited(i.createdAt)}</td>
                  <td className="pr-3 text-right">
                    <RowMenu
                      label={i.email}
                      items={[
                        { label: "Copy invite link", onClick: () => navigator.clipboard.writeText(inviteUrl(i.email)) },
                        { label: "Resend email", onClick: () => act(() => emailInvite(i.email)) },
                        { label: "Cancel invite", danger: true, onClick: () => act(() => revokeInvite(i.email)) },
                      ]}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <div className="mt-6 grid gap-2 text-[13px] text-muted sm:grid-cols-2">
        <p><strong className="text-ink">Editor:</strong> {ROLE_INFO.editor}</p>
        <p><strong className="text-ink">Admin:</strong> {ROLE_INFO.admin}</p>
      </div>
    </>
  );
}

function Avatar({ email, pending }: { email: string; pending?: boolean }) {
  return (
    <span aria-hidden className={`grid size-9 shrink-0 place-items-center rounded-full text-sm font-bold ${pending ? "border border-dashed border-line text-muted" : "bg-ink text-bg"}`}>
      {(email || "?")[0].toUpperCase()}
    </span>
  );
}

function CopyLink({ link }: { link: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="mt-2 flex items-center gap-2">
      <code className="min-w-0 flex-1 truncate rounded-lg bg-surface px-2 py-1.5 text-xs">{link}</code>
      <button type="button" onClick={() => navigator.clipboard.writeText(link).then(() => setCopied(true))} className="rounded-lg border border-line bg-surface px-2.5 py-1.5 text-xs font-bold">
        {copied ? "Copied" : "Copy"}
      </button>
    </div>
  );
}
