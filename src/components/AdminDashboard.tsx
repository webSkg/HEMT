"use client";

import { useEffect, useState } from "react";
import CmsManager from "./CmsManager";
import GalleryManager from "./GalleryManager";
import TeamManager from "./TeamManager";
import SuccessStoriesManager from "./SuccessStoriesManager";

type Donation = { id:string; name:string; email:string|null; amount:number; program:string; status:string; paymentMode:"RAZORPAY"|"UPI_QR"|"BANK_TRANSFER"; reference:string; paymentReference:string|null; panLast4:string|null; date:string };
type Content = {
  home: Record<string,string>;
  programs: Array<{title:string;text:string;detail:string}>;
  pages: Record<string, Record<string,string>>;
};
type TeamMember = {id:string;name:string;role:string;description:string;imageUrl:string|null;group:"TEAM"|"BOARD";sortOrder:number;publishStatus:"DRAFT"|"PUBLISHED"|"ARCHIVED"};
type SuccessStory = {id:string;name:string;fatherName:string|null;address:string|null;illness:string;treatmentStatus:"TREATED"|"TREATMENT_ONGOING"|"OTHER";summary:string;imageUrl:string|null;detailPdfUrl:string|null;consentConfirmed:boolean;publishStatus:"DRAFT"|"PUBLISHED"|"ARCHIVED"};

export default function AdminDashboard() {
  const [authenticated, setAuthenticated] = useState<boolean | null>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [tab, setTab] = useState("overview");
  const [donations, setDonations] = useState<Donation[]>([]);
  const [causes, setCauses] = useState<Array<{id:string;title:string;status:string;publishStatus:string}>>([]);
  const [programs, setPrograms] = useState<Array<{id:string;title:string;publishStatus:string}>>([]);
  const [events, setEvents] = useState<Array<{id:string;title:string;status:string;publishStatus:string}>>([]);
  const [resources, setResources] = useState<Array<{id:string;title:string;type:string;publishStatus:string}>>([]);
  const [messages, setMessages] = useState<Array<{id:string;name:string;email:string;subject:string|null;message:string;status:string}>>([]);
  const [content, setContent] = useState<Content | null>(null);
  const [saveMessage, setSaveMessage] = useState("");
  const [saveStatus, setSaveStatus] = useState<"success" | "error" | "saving" | null>(null);
  const [selectedPage, setSelectedPage] = useState("home");
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [galleries,setGalleries]=useState<Array<{id:string;title:string;slug:string;description?:string|null;publishStatus:"DRAFT"|"PUBLISHED"|"ARCHIVED";items:Array<{id?:string;title?:string;url:string;thumbnailUrl?:string;altText?:string;type:"IMAGE"|"VIDEO"|"DOCUMENT";causeId?:string|null;sortOrder:number}>}>>([]);
  const [galleryCauses,setGalleryCauses]=useState<Array<{id:string;title:string}>>([]);
  const [teamMembers,setTeamMembers]=useState<TeamMember[]>([]);
  const [successStories,setSuccessStories]=useState<SuccessStory[]>([]);

  useEffect(() => { fetch("/api/admin/session").then(r => r.json()).then(d => setAuthenticated(d.authenticated)); }, []);

  useEffect(() => {
    if (!authenticated) return;
    fetch("/api/admin/donations").then(r => r.json()).then(setDonations);
    fetch("/api/admin/content").then(r => r.json()).then(setContent);
    fetch("/api/admin/causes").then(r => r.json()).then((data) => setCauses(Array.isArray(data) ? data : []));
    fetch("/api/admin/programs").then(r => r.json()).then((data) => setPrograms(Array.isArray(data) ? data : []));
    fetch("/api/admin/events").then(r => r.json()).then((data) => setEvents(Array.isArray(data) ? data : []));
    fetch("/api/admin/resources").then(r => r.json()).then((data) => setResources(Array.isArray(data) ? data : []));
    fetch("/api/admin/messages").then(r => r.json()).then((data) => setMessages(Array.isArray(data) ? data : []));
    fetch("/api/admin/team").then(r => r.json()).then((data) => setTeamMembers(Array.isArray(data) ? data : []));
    fetch("/api/admin/success-stories").then(r => r.json()).then((data) => setSuccessStories(Array.isArray(data) ? data : []));
    fetch("/api/admin/galleries").then(r => r.json()).then((data) => setGalleries(Array.isArray(data) ? data : []));
    fetch("/api/admin/gallery").then(r=>r.json()).then(data=>{if(data?.galleries)setGalleries(data.galleries);if(Array.isArray(data?.causes))setGalleryCauses(data.causes);});
  }, [authenticated]);

  async function login(event: React.FormEvent) {
    event.preventDefault(); setError("");
    const response = await fetch("/api/admin/login", { method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({ email, password }) });
    if (response.ok) setAuthenticated(true); else setError("Invalid administrator credentials.");
  }

  async function logout() {
    await fetch("/api/admin/logout", { method:"POST" }); setAuthenticated(false);
  }

  async function saveContent() {
    setSaveStatus("saving");
    setSaveMessage("Saving changes…");

    try {
      const response = await fetch("/api/admin/content", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(content),
      });

      if (!response.ok) throw new Error("Save failed");

      setSaveStatus("success");
      setSaveMessage("Changes saved successfully.");
    } catch {
      setSaveStatus("error");
      setSaveMessage("Changes could not be saved. Please try again.");
    }

    window.setTimeout(() => {
      setSaveStatus(null);
      setSaveMessage("");
    }, 4000);
  }

  async function refreshCms(kind?:"causes"|"programs"|"events"|"resources"|"galleries") {
    if (!kind) return;
    const response=await fetch(`/api/admin/${kind}`);
    const data=await response.json().catch(()=>[]);
    if (!Array.isArray(data)) return;
    if (kind=== "causes") setCauses(data as typeof causes);
    if (kind=== "programs" ) setPrograms(data as typeof programs);
    if (kind=== "events") setEvents(data as typeof events);
    if (kind=== "resources") setResources(data as typeof resources);
    if (kind=== "galleries") setGalleries(data as typeof galleries);
  }

  async function refreshDonations(){
    const response=await fetch("/api/admin/donations");
    const data=await response.json().catch(()=>[]);
    if(Array.isArray(data))setDonations(data);
  }

  async function refreshMessages(){
    const response=await fetch("/api/admin/messages");
    const data=await response.json().catch(()=>[]);
    if(Array.isArray(data))setMessages(data);
  }

  async function refreshGalleries(){
    const response=await fetch("/api/admin/gallery");
    const data=await response.json().catch(()=>null);
    if(data?.galleries)setGalleries(data.galleries);
    if(Array.isArray(data?.causes))setGalleryCauses(data.causes);
  }

  async function refreshTeam(){const response=await fetch("/api/admin/team");const data=await response.json().catch(()=>[]);if(Array.isArray(data))setTeamMembers(data)}
  async function refreshSuccessStories(){const response=await fetch("/api/admin/success-stories");const data=await response.json().catch(()=>[]);if(Array.isArray(data))setSuccessStories(data)}

  if (authenticated === null) return <main className="admin-shell"><p>Checking session…</p></main>;

  if (!authenticated) return (
    <main className="admin-login">
      <form onSubmit={login}>
        <p className="eyebrow">Restricted access</p>
        <h1>HEMT Admin</h1>
        <label>Administrator email<input type="email" value={email} onChange={e => setEmail(e.target.value)} required placeholder="Email address" /></label>
        <label>Password<input type="password" value={password} onChange={e => setPassword(e.target.value)} required placeholder="Password" /></label>
        {error && <p className="admin-error">{error}</p>}
        <button className="button-primary full" type="submit">Sign in</button>
      </form>
    </main>
  );

  const paid = donations.filter(d => d.status === "PAID");
  const total = paid.reduce((sum, d) => sum + d.amount, 0);

  return (
    <main className={`dashboard-shell ${sidebarOpen ? "sidebar-open" : "sidebar-collapsed"}`}>
      <aside>
        <button
          type="button"
          className="sidebar-toggle"
          onClick={() => setSidebarOpen((open) => !open)}
          aria-label={sidebarOpen ? "Close sidebar" : "Open sidebar"}
          title={sidebarOpen ? "Close sidebar" : "Open sidebar"}
        >
          <span aria-hidden="true">{sidebarOpen ? "‹" : "›"}</span>
        </button>
        <div className="dashboard-brand"><span className="brand-mark">H</span><strong>HEMT Admin</strong></div>
        <button className={tab === "overview" ? "active" : ""} onClick={() => setTab("overview")} title="Overview"><span className="nav-icon" aria-hidden="true">▦</span><span className="nav-label">Overview</span></button>
        <button className={tab === "donations" ? "active" : ""} onClick={() => setTab("donations")} title="Donations"><span className="nav-icon" aria-hidden="true">₹</span><span className="nav-label">Donations</span></button>
        <button className={tab === "content" ? "active" : ""} onClick={() => setTab("content")} title="Content"><span className="nav-icon" aria-hidden="true">Aa</span><span className="nav-label">Content</span></button>
        <button className={tab === "causes" ? "active" : ""} onClick={() => setTab("causes")} title="Causes"><span className="nav-icon" aria-hidden="true">♥</span><span className="nav-label">Causes</span></button>
        <button className={tab === "programs" ? "active" : ""} onClick={() => setTab("programs")} title="Programs"><span className="nav-icon" aria-hidden="true">▣</span><span className="nav-label">Programs</span></button>
        <button className={tab === "events" ? "active" : ""} onClick={() => setTab("events")} title="Events"><span className="nav-icon" aria-hidden="true">◷</span><span className="nav-label">Events</span></button>
        <button className={tab === "success-stories" ? "active" : ""} onClick={() => setTab("success-stories")} title="Success stories"><span className="nav-icon" aria-hidden="true">✦</span><span className="nav-label">Success stories</span></button>
        <button className={tab === "resources" ? "active" : ""} onClick={() => setTab("resources")} title="Resources"><span className="nav-icon" aria-hidden="true">▤</span><span className="nav-label">Resources</span></button>
        <button className={tab === "team" ? "active" : ""} onClick={() => setTab("team")} title="Team"><span className="nav-icon" aria-hidden="true">♙</span><span className="nav-label">Team / Board</span></button>
        <button className={tab === "messages" ? "active" : ""} onClick={() => setTab("messages")} title="Messages"><span className="nav-icon" aria-hidden="true">✉</span><span className="nav-label">Messages</span></button>
        <button className={tab === "gallery" ? "active" : ""} onClick={() => setTab("gallery")} title="Gallery"><span className="nav-icon" aria-hidden="true">🖼️</span><span className="nav-label">Gallery</span></button>
        <button className="logout" onClick={logout} title="Sign out"><span className="nav-icon" aria-hidden="true">↪</span><span className="nav-label">Sign out</span></button>
      </aside>
      {saveStatus && saveMessage && (
        <div className={`admin-toast ${saveStatus}`} role="status" aria-live="polite">
          <span className="toast-icon" aria-hidden="true">
            {saveStatus === "success" ? "✓" : saveStatus === "error" ? "!" : "…"}
          </span>
          <span>{saveMessage}</span>
          <button type="button" onClick={() => { setSaveStatus(null); setSaveMessage(""); }} aria-label="Dismiss notification">×</button>
        </div>
      )}
      <section className="dashboard-content">
        {tab === "overview" && <>
          <div className="dashboard-heading"><div><p className="eyebrow">Dashboard</p><h1>Good day, Administrator</h1></div></div>
          <div className="stat-grid">
            <article><span>Paid donations</span><strong>₹{total.toLocaleString("en-IN")}</strong><small>{paid.length} successful gifts</small></article>
            <article><span>All records</span><strong>{donations.length}</strong><small>Donation submissions</small></article>
            <article><span>Active programs</span><strong>{content?.programs.length || 0}</strong><small>Public programs</small></article>
          </div>
          <div className="dashboard-table-card"><h2>Recent donations</h2><DonationTable donations={donations.slice(0,5)} /></div>
        </>}
        {tab === "donations" && <><div className="dashboard-heading"><div><p className="eyebrow">Records</p><h1>Donations</h1></div></div><div className="dashboard-table-card"><DonationTable donations={donations} onChanged={refreshDonations}/></div></>}
        {tab === "content" && content && <>
          <div className="dashboard-heading"><div><p className="eyebrow">Website management</p><h1>Edit public content</h1></div><button className="button-primary" onClick={saveContent} disabled={saveStatus === "saving"}>{saveStatus === "saving" ? "Saving…" : "Save changes"}</button></div>
          <div className="content-editor">
            <div className="page-editor-tabs">
              <button type="button" className={selectedPage === "home" ? "active" : ""} onClick={() => setSelectedPage("home")}>Landing page</button>
              <button type="button" className={selectedPage === "programs" ? "active" : ""} onClick={() => setSelectedPage("programs")}>Programs</button>
              {Object.keys(content.pages).map((slug) => (
                <button type="button" key={slug} className={selectedPage === slug ? "active" : ""} onClick={() => setSelectedPage(slug)}>{slug}</button>
              ))}
            </div>

            {selectedPage === "home" && <>
              <h2>Landing page</h2>
              {Object.entries(content.home).map(([key,value]) => <label key={key}>{key}<textarea value={value} onChange={e => setContent({...content, home:{...content.home,[key]:e.target.value}})} /></label>)}
            </>}

            {selectedPage === "programs" && <>
              <h2>Programme cards</h2>
              {content.programs.map((program,index) => <div className="program-editor" key={`${program.title}-${index}`}>
                <label>Title<input value={program.title} onChange={e => {const programs=[...content.programs]; programs[index]={...programs[index],title:e.target.value}; setContent({...content, programs});}} /></label>
                <label>Description<textarea value={program.text} onChange={e => {const programs=[...content.programs]; programs[index]={...programs[index],text:e.target.value}; setContent({...content, programs});}} /></label>
                <label>Page detail<textarea value={program.detail} onChange={e => {const programs=[...content.programs]; programs[index]={...programs[index],detail:e.target.value}; setContent({...content, programs});}} /></label>
              </div>)}
            </>}

            {selectedPage !== "home" && selectedPage !== "programs" && content.pages[selectedPage] && <>
              <h2>Edit /{selectedPage}</h2>
              {Object.entries(content.pages[selectedPage]).map(([key,value]) => <label key={key}>{key}<textarea value={value} onChange={e => setContent({...content,pages:{...content.pages,[selectedPage]:{...content.pages[selectedPage],[key]:e.target.value}}})} /></label>)}
            </>}
          </div>
        </>}
        {tab === "causes" && <><div className="dashboard-heading"><div><p className="eyebrow">CMS</p><h1>Causes</h1></div></div><div className="dashboard-table-card"><CmsManager kind="causes" records={causes as unknown as Array<Record<string,unknown>&{id:string;title:string;publishStatus:string}>} onChanged={()=>refreshCms("causes")}/></div></>}
        {tab === "programs" && <><div className="dashboard-heading"><div><p className="eyebrow">CMS</p><h1>Programs</h1></div></div><div className="dashboard-table-card"><CmsManager kind="programs" records={programs as unknown as Array<Record<string,unknown>&{id:string;title:string;publishStatus:string}>} onChanged={()=>refreshCms("programs")}/></div></>}
        {tab === "events" && <><div className="dashboard-heading"><div><p className="eyebrow">CMS</p><h1>Events</h1></div></div><div className="dashboard-table-card"><CmsManager kind="events" records={events as unknown as Array<Record<string,unknown>&{id:string;title:string;publishStatus:string}>} onChanged={()=>refreshCms("events")}/></div></>}
        {tab === "success-stories" && <><div className="dashboard-heading"><div><p className="eyebrow">CMS · consent required to publish</p><h1>Success stories</h1></div></div><div className="dashboard-table-card"><SuccessStoriesManager stories={successStories.map(story=>({...story,fatherName:story.fatherName||"",address:story.address||"",imageUrl:story.imageUrl||"",detailPdfUrl:story.detailPdfUrl||""}))} onChanged={refreshSuccessStories}/></div></>}
        {tab === "resources" && <><div className="dashboard-heading"><div><p className="eyebrow">CMS</p><h1>Resources</h1></div></div><div className="dashboard-table-card"><CmsManager kind="resources" records={resources as unknown as Array<Record<string,unknown>&{id:string;title:string;publishStatus:string}>} onChanged={()=>refreshCms("resources")}/></div></>}
        {tab === "team" && <><div className="dashboard-heading"><div><p className="eyebrow">CMS</p><h1>Team and board</h1></div></div><div className="dashboard-table-card"><TeamManager members={teamMembers} onChanged={refreshTeam}/></div></>}
        {tab === "messages" && <><div className="dashboard-heading"><div><p className="eyebrow">Inbox</p><h1>Contact Messages</h1></div></div><div className="dashboard-table-card"><MessageTable messages={messages} onChanged={refreshMessages}/></div></>}
        {tab === "gallery" && <><div className="dashboard-heading"><div><p className="eyebrow">Website media</p><h1>Gallery</h1></div></div><div className="dashboard-table-card"><GalleryManager galleries={galleries} causes={galleryCauses} onChanged={refreshGalleries}/></div></>}
      </section>
    </main>
  );
}

function DonationTable({ donations, onChanged }: { donations: Donation[]; onChanged?: () => void }) {
  async function updateStatus(id:string, status:string) {
    await fetch(`/api/admin/donations/${id}`, { method:"PATCH", headers:{"Content-Type":"application/json"}, body:JSON.stringify({ status }) });
    onChanged?.();
  }

  async function remove(id:string) {
    if (confirm("Delete this donation record?")) {
      await fetch(`/api/admin/donations/${id}`, { method:"DELETE" });
      onChanged?.();
    }
  }

  return <><p className="donation-reconcile-note">UPI QR and bank-transfer donations remain pending until finance verifies the credit in the bank statement. Only then mark them as PAID.</p><div className="table-wrap"><table><thead><tr><th>Donor / reference</th><th>Payment mode</th><th>UTR / bank reference</th><th>PAN</th><th>Program</th><th>Amount</th><th>Status</th><th>Date</th><th>Actions</th></tr></thead><tbody>{donations.map(d => <tr key={d.id}><td><strong>{d.name}</strong><small>{d.email||"No email supplied"} · {d.reference}</small></td><td>{d.paymentMode==="UPI_QR"?"UPI QR":d.paymentMode==="BANK_TRANSFER"?"Bank transfer":"Razorpay"}</td><td>{d.paymentReference||"—"}</td><td>{d.panLast4?`••••••${d.panLast4}`:"—"}</td><td>{d.program}</td><td>₹{d.amount.toLocaleString("en-IN")}</td><td><select className="cms-status-select" value={d.status} onChange={e=>updateStatus(d.id,e.target.value)}><option>PENDING</option><option>PAID</option><option>FAILED</option><option>REFUNDED</option><option>CANCELLED</option></select></td><td>{d.date}</td><td><button type="button" className="cms-button danger" onClick={()=>remove(d.id)}>Delete</button></td></tr>)}</tbody></table></div></>;
}

function MessageTable({messages,onChanged}:{messages:Array<{id:string;name:string;email:string;subject:string|null;message:string;status:string}>;onChanged:()=>void}){
  async function update(id:string,status:string){await fetch(`/api/admin/messages/${id}`,{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify({status})});onChanged()}
  async function remove(id:string){if(confirm("Delete this message?")){await fetch(`/api/admin/messages/${id}`,{method:"DELETE"});onChanged()}}
  return <div className="table-wrap"><table><thead><tr><th>Sender</th><th>Subject</th><th>Message</th><th>Status</th><th>Actions</th></tr></thead><tbody>{messages.map(item=><tr key={item.id}><td><strong>{item.name}</strong><small>{item.email}</small></td><td>{item.subject||"—"}</td><td>{item.message}</td><td><select className="cms-status-select" value={item.status} onChange={e=>update(item.id,e.target.value)}><option>NEW</option><option>READ</option><option>RESPONDED</option><option>ARCHIVED</option></select></td><td><button type="button" className="cms-button danger" onClick={()=>remove(item.id)}>Delete</button></td></tr>)}</tbody></table></div>;
}
