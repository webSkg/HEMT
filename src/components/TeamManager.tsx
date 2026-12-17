"use client";

import { useRef, useState } from "react";

type TeamMember = {
  id: string;
  name: string;
  role: string;
  description: string;
  imageUrl: string | null;
  group: "TEAM" | "BOARD";
  sortOrder: number;
  publishStatus: "DRAFT" | "PUBLISHED" | "ARCHIVED";
};

const emptyMember = (): Omit<TeamMember, "id"> => ({ name: "", role: "", description: "", imageUrl: "", group: "TEAM", sortOrder: 0, publishStatus: "DRAFT" });

export default function TeamManager({ members, onChanged }: { members: TeamMember[]; onChanged: () => void }) {
  const [editing, setEditing] = useState<(TeamMember | Omit<TeamMember, "id">) | null>(null);
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  async function uploadPhoto(file: File) {
    setUploading(true);
    setMessage("");
    const form = new FormData();
    form.append("file", file);
    form.append("altText", editing?.name || file.name);
    const response = await fetch("/api/admin/media/upload-public", { method: "POST", body: form });
    const result = await response.json().catch(() => null);
    if (response.ok && result?.media?.secureUrl) setEditing((current) => current ? { ...current, imageUrl: result.media.secureUrl } : current);
    else setMessage(result?.error || "Photo upload failed.");
    setUploading(false);
  }

  async function save(event: React.FormEvent) {
    event.preventDefault();
    if (!editing) return;
    setBusy(true);
    setMessage("");
    const isNew = !("id" in editing);
    const response = await fetch(isNew ? "/api/admin/team" : `/api/admin/team/${editing.id}`, {
      method: isNew ? "POST" : "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(editing),
    });
    const result = await response.json().catch(() => null);
    if (response.ok) {
      setEditing(null);
      onChanged();
    } else setMessage(result?.error || "Unable to save team profile.");
    setBusy(false);
  }

  async function remove(member: TeamMember) {
    if (!confirm(`Delete ${member.name}'s profile?`)) return;
    const response = await fetch(`/api/admin/team/${member.id}`, { method: "DELETE" });
    if (response.ok) onChanged();
  }

  return (
    <div className="cms-manager team-manager">
      <div className="cms-toolbar"><div><h2>Team and board profiles</h2><p>Add photos, roles, and short bios. Use the group selector to place people on the Team or Board Members page.</p></div><button className="button-primary" type="button" onClick={() => { setEditing(emptyMember()); setMessage(""); }}>+ Add person</button></div>
      {editing && <form className="cms-form" onSubmit={save}>
        <div className="cms-form-grid">
          <label>Name<input value={editing.name} onChange={(event) => setEditing({ ...editing, name: event.target.value })} required /></label>
          <label>Role<input value={editing.role} onChange={(event) => setEditing({ ...editing, role: event.target.value })} required /></label>
          <label>Page<select value={editing.group} onChange={(event) => setEditing({ ...editing, group: event.target.value as TeamMember["group"] })}><option value="TEAM">Our team</option><option value="BOARD">Board members</option></select></label>
          <label>Visibility<select value={editing.publishStatus} onChange={(event) => setEditing({ ...editing, publishStatus: event.target.value as TeamMember["publishStatus"] })}><option value="DRAFT">DRAFT</option><option value="PUBLISHED">PUBLISHED</option><option value="ARCHIVED">ARCHIVED</option></select></label>
        </div>
        <label>Short description<textarea value={editing.description} onChange={(event) => setEditing({ ...editing, description: event.target.value })} /></label>
        <label>Display order<input type="number" min="0" value={editing.sortOrder} onChange={(event) => setEditing({ ...editing, sortOrder: Number(event.target.value) })} /></label>
        <div className="team-photo-upload">
          <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => { const file = event.target.files?.[0]; if (file) void uploadPhoto(file); event.currentTarget.value = ""; }} />
          <button type="button" className="cms-button" onClick={() => fileRef.current?.click()} disabled={uploading}>{uploading ? "Uploading…" : editing.imageUrl ? "Replace photo" : "Upload photo"}</button>
          {editing.imageUrl && <img src={editing.imageUrl} alt="Team member preview" />}
        </div>
        {message && <p className="admin-error">{message}</p>}
        <div className="cms-actions"><button className="button-primary" type="submit" disabled={busy || uploading}>{busy ? "Saving…" : "Save profile"}</button><button className="cms-button secondary" type="button" onClick={() => setEditing(null)}>Cancel</button></div>
      </form>}
      <div className="table-wrap"><table><thead><tr><th>Person</th><th>Page</th><th>Visibility</th><th>Actions</th></tr></thead><tbody>{members.map((member) => <tr key={member.id}><td><strong>{member.name}</strong><small>{member.role}</small></td><td>{member.group === "BOARD" ? "Board members" : "Our team"}</td><td>{member.publishStatus}</td><td><div className="cms-row-actions"><button type="button" onClick={() => { setEditing({ ...member }); setMessage(""); }}>Edit</button><button type="button" className="danger" onClick={() => void remove(member)}>Delete</button></div></td></tr>)}</tbody></table></div>
    </div>
  );
}
