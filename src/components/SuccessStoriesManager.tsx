"use client";

import { useRef, useState } from "react";

type Story = {
  id?: string;
  name: string;
  fatherName: string;
  address: string;
  illness: string;
  treatmentStatus: "TREATED" | "TREATMENT_ONGOING" | "OTHER";
  summary: string;
  imageUrl: string;
  detailPdfUrl: string;
  consentConfirmed: boolean;
  publishStatus: "DRAFT" | "PUBLISHED" | "ARCHIVED";
};

const emptyStory = (): Story => ({ name: "", fatherName: "", address: "", illness: "", treatmentStatus: "TREATED", summary: "", imageUrl: "", detailPdfUrl: "", consentConfirmed: false, publishStatus: "DRAFT" });

export default function SuccessStoriesManager({ stories, onChanged }: { stories: Story[]; onChanged: () => void }) {
  const [editing, setEditing] = useState<Story | null>(null);
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState<"photo" | "pdf" | null>(null);
  const [message, setMessage] = useState("");
  const photoRef = useRef<HTMLInputElement>(null);
  const pdfRef = useRef<HTMLInputElement>(null);

  async function upload(file: File, kind: "photo" | "pdf") {
    if (!editing) return;
    setUploading(kind);
    setMessage("");
    const form = new FormData();
    form.append("file", file);
    form.append("altText", editing.name || file.name);
    const response = await fetch("/api/admin/media/upload-public", { method: "POST", body: form });
    const result = await response.json().catch(() => null);
    const url = result?.media?.secureUrl;
    if (response.ok && url) setEditing((current) => current ? { ...current, [kind === "photo" ? "imageUrl" : "detailPdfUrl"]: url } : current);
    else setMessage(result?.error || "Upload failed.");
    setUploading(null);
  }

  async function save(event: React.FormEvent) {
    event.preventDefault();
    if (!editing) return;
    setBusy(true);
    setMessage("");
    const isNew = !editing.id;
    const response = await fetch(isNew ? "/api/admin/success-stories" : `/api/admin/success-stories/${editing.id}`, {
      method: isNew ? "POST" : "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(editing),
    });
    const result = await response.json().catch(() => null);
    if (response.ok) {
      setEditing(null);
      onChanged();
    } else setMessage(result?.error || "Unable to save story.");
    setBusy(false);
  }

  async function remove(story: Story) {
    if (!story.id || !confirm(`Delete the story for ${story.name}?`)) return;
    const response = await fetch(`/api/admin/success-stories/${story.id}`, { method: "DELETE" });
    if (response.ok) onChanged();
  }

  return (
    <div className="cms-manager success-story-manager">
      <div className="cms-toolbar"><div><h2>Success stories</h2><p>No slug is required. Stories stay in draft until published.</p></div><button className="button-primary" type="button" onClick={() => { setEditing(emptyStory()); setMessage(""); }}>+ Add story</button></div>
      <div className="story-privacy-notice" role="note"><strong>Privacy before publishing:</strong> Patient name, family details, address, health information, photos, and the uploaded PDF may be sensitive. Publish only with informed, written permission covering every detail and attachment. The public story card hides father’s name and address; the PDF link is public when the story is published, so upload only a consent-approved copy.</div>
      {editing && <form className="cms-form" onSubmit={save}>
        <div className="cms-form-grid">
          <label>Patient name or approved public name<input value={editing.name} onChange={(event) => setEditing({ ...editing, name: event.target.value })} required /></label>
          <label>Father’s name (admin record)<input value={editing.fatherName} onChange={(event) => setEditing({ ...editing, fatherName: event.target.value })} /></label>
          <label>Address (admin record)<textarea value={editing.address} onChange={(event) => setEditing({ ...editing, address: event.target.value })} /></label>
          <label>Illness / health challenge<input value={editing.illness} onChange={(event) => setEditing({ ...editing, illness: event.target.value })} required /></label>
          <label>Treatment status<select value={editing.treatmentStatus} onChange={(event) => setEditing({ ...editing, treatmentStatus: event.target.value as Story["treatmentStatus"] })}><option value="TREATED">Treated</option><option value="TREATMENT_ONGOING">Treatment going on</option><option value="OTHER">Other</option></select></label>
          <label>Visibility<select value={editing.publishStatus} onChange={(event) => setEditing({ ...editing, publishStatus: event.target.value as Story["publishStatus"] })}><option value="DRAFT">DRAFT</option><option value="PUBLISHED">PUBLISHED</option><option value="ARCHIVED">ARCHIVED</option></select></label>
        </div>
        <label>Short public story<textarea value={editing.summary} onChange={(event) => setEditing({ ...editing, summary: event.target.value })} /></label>
        <div className="story-upload-row">
          <div className="team-photo-upload"><input ref={photoRef} type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => { const file = event.target.files?.[0]; if (file) void upload(file, "photo"); event.currentTarget.value = ""; }} /><button type="button" className="cms-button" onClick={() => photoRef.current?.click()} disabled={uploading !== null}>{uploading === "photo" ? "Uploading photo…" : editing.imageUrl ? "Replace photo" : "Upload photo"}</button>{editing.imageUrl && <img src={editing.imageUrl} alt="Story photo preview" />}</div>
          <div className="story-pdf-upload"><input ref={pdfRef} type="file" accept="application/pdf" onChange={(event) => { const file = event.target.files?.[0]; if (file) void upload(file, "pdf"); event.currentTarget.value = ""; }} /><button type="button" className="cms-button" onClick={() => pdfRef.current?.click()} disabled={uploading !== null}>{uploading === "pdf" ? "Uploading PDF…" : editing.detailPdfUrl ? "Replace details PDF" : "Upload consent-approved details PDF"}</button>{editing.detailPdfUrl && <span>PDF attached for public access after publication.</span>}</div>
        </div>
        <label className="story-consent-check"><input type="checkbox" checked={editing.consentConfirmed} onChange={(event) => setEditing({ ...editing, consentConfirmed: event.target.checked })} /><span>I confirm that informed written permission covers public publication of the story, photo, identifying details and PDF, and that the uploaded PDF is approved for public access.</span></label>
        {message && <p className="admin-error">{message}</p>}
        <div className="cms-actions"><button className="button-primary" type="submit" disabled={busy || uploading !== null}>{busy ? "Saving…" : "Save story"}</button><button className="cms-button secondary" type="button" onClick={() => setEditing(null)}>Cancel</button></div>
      </form>}
      <div className="table-wrap"><table><thead><tr><th>Story</th><th>Treatment</th><th>Consent</th><th>Visibility</th><th>Actions</th></tr></thead><tbody>{stories.map((story) => <tr key={story.id}><td><strong>{story.name}</strong><small>{story.illness}</small></td><td>{story.treatmentStatus === "TREATMENT_ONGOING" ? "Treatment going on" : story.treatmentStatus === "TREATED" ? "Treated" : "Other"}</td><td>{story.consentConfirmed ? "Confirmed" : "Not confirmed"}</td><td>{story.publishStatus}</td><td><div className="cms-row-actions"><button type="button" onClick={() => { setEditing({ ...story, fatherName: story.fatherName || "", address: story.address || "", imageUrl: story.imageUrl || "", detailPdfUrl: story.detailPdfUrl || "" }); setMessage(""); }}>Edit</button><button type="button" className="danger" onClick={() => void remove(story)}>Delete</button></div></td></tr>)}</tbody></table></div>
    </div>
  );
}
