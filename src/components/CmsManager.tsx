"use client";

import { useRef, useState } from "react";

type Kind="causes"|"programs"|"events"|"resources";
type RecordItem=Record<string,unknown> & {id:string;title:string;publishStatus:string};

export default function CmsManager({kind,records,onChanged}:{kind:Kind;records:RecordItem[];onChanged:()=>void}){
  const [editing,setEditing]=useState<RecordItem|null>(null);
  const [open,setOpen]=useState(false);
  const [busy,setBusy]=useState(false);
  const [uploading,setUploading]=useState(false);
  const [message,setMessage]=useState("");
  const documentInput=useRef<HTMLInputElement>(null);
  const causeImageInput=useRef<HTMLInputElement>(null);

  const labels={causes:"Cause",programs:"Program",events:"Event",resources:"Resource"};
  function startNew(){setEditing(defaultRecord(kind));setOpen(true);setMessage("");}

  async function uploadResourceFile(file:File){
    setUploading(true);setMessage("");const form=new FormData();form.append("file",file);form.append("altText",String(editing?.title||file.name));
    const response=await fetch("/api/admin/media/upload-public",{method:"POST",body:form});const result=await response.json().catch(()=>null);
    if(response.ok&&result?.media?.secureUrl)setEditing(current=>current?{...current,documentUrl:result.media.secureUrl}:current);else setMessage(result?.error||"Document upload failed.");setUploading(false);
  }

  async function uploadCauseImage(file:File){
    setUploading(true);setMessage("");const form=new FormData();form.append("file",file);form.append("altText",String(editing?.title||file.name));
    const response=await fetch("/api/admin/media/upload-public",{method:"POST",body:form});const result=await response.json().catch(()=>null);
    if(response.ok&&result?.media?.secureUrl)setEditing(current=>current?{...current,featuredImage:result.media.secureUrl}:current);else setMessage(result?.error||"Cause photo upload failed.");setUploading(false);
  }

  async function save(event:React.FormEvent){event.preventDefault();if(!editing)return;setBusy(true);setMessage("");
    const method=editing.id?"PUT":"POST";
    const url=editing.id?`/api/admin/${kind}/${editing.id}`:`/api/admin/${kind}`;
    const payload:Record<string,unknown>={...editing};delete payload.id;
    const response=await fetch(url,{method,headers:{"Content-Type":"application/json"},body:JSON.stringify(normalize(kind,payload))});
    if(!response.ok){const result=await response.json().catch(()=>null);setMessage(result?.error||"Unable to save.");}else{setOpen(false);setEditing(null);onChanged();}
    setBusy(false);
  }

  async function remove(record:RecordItem){if(!confirm(`Delete ${record.title}?`))return;const response=await fetch(`/api/admin/${kind}/${record.id}`,{method:"DELETE"});if(response.ok)onChanged();}

  return <div className="cms-manager"><div className="cms-toolbar"><h2>{labels[kind]}</h2><button className="button-primary" type="button" onClick={startNew}>+ Add {labels[kind]}</button></div>
    {open&&editing&&<form className="cms-form" onSubmit={save}>
      <div className="cms-form-grid">
        <label>Title<input value={String(editing.title||"")} onChange={e=>setEditing({...editing,title:e.target.value})} required /></label>
        <label>Slug<input value={String(editing.slug||"")} onChange={e=>setEditing({...editing,slug:e.target.value.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"")})} required pattern="[a-z0-9-]+" /></label>
        <label>Visibility<select value={String(editing.publishStatus||"DRAFT")} onChange={e=>setEditing({...editing,publishStatus:e.target.value})}><option>DRAFT</option><option>PUBLISHED</option><option>ARCHIVED</option></select></label>
        {kind==="causes"&&<><label>Status<select value={String(editing.status||"ACTIVE")} onChange={e=>setEditing({...editing,status:e.target.value})}><option>ACTIVE</option><option>COMPLETED</option><option>PAUSED</option></select></label><label>Target amount (₹)<input type="number" min="0" value={Number(editing.targetAmount||0)} onChange={e=>setEditing({...editing,targetAmount:Number(e.target.value)})}/></label></>}
        {kind === "events" && (
          <>
            <label>Start date
              <input type="datetime-local" value={String(editing.startAt||"").slice(0,16)} onChange={e=>setEditing({...editing,startAt:e.target.value})} required />
            </label>
            <label>Status
              <select value={String(editing.status||"UPCOMING")} onChange={e=>setEditing({...editing,status:e.target.value})}>
                <option>UPCOMING</option><option>ONGOING</option><option>COMPLETED</option><option>CANCELLED</option>
              </select>
            </label>
            <label>Location<input value={String(editing.location||"")} onChange={e=>setEditing({...editing,location:e.target.value})} /></label>
            <label>Registration URL<input value={String(editing.registrationUrl||"")} onChange={e=>setEditing({...editing,registrationUrl:e.target.value})} /></label>
          </>
        )}
        {kind === "resources" && (
          <>
            <label>Type<select value={String(editing.type||"NGO_DOCUMENT")} onChange={e=>setEditing({...editing,type:e.target.value})}><option value="NGO_DOCUMENT">NGO supporting document</option><option value="REPORT">Report</option><option value="POLICY">Policy</option><option value="GUIDE">Guide</option></select></label>
            <label>Document URL<input value={String(editing.documentUrl||"")} onChange={e=>setEditing({...editing,documentUrl:e.target.value})} /></label>
            <div className="document-upload-control"><input ref={documentInput} type="file" accept="application/pdf,image/jpeg,image/png,image/webp" onChange={e=>{const file=e.target.files?.[0];if(file)void uploadResourceFile(file);e.currentTarget.value="";}}/><button type="button" className="cms-button" onClick={()=>documentInput.current?.click()} disabled={uploading}>{uploading?"Uploading…":editing.documentUrl?"Replace document file":"Upload PDF or image"}</button>{Boolean(editing.documentUrl)&&<a href={String(editing.documentUrl)} target="_blank" rel="noreferrer">Open uploaded file ↗</a>}</div>
          </>
        )}
        {kind === "programs" && (
          <>
            <label>Location<input value={String(editing.location||"")} onChange={e=>setEditing({...editing,location:e.target.value})} /></label>
            <label>Objectives<textarea value={String(editing.objectives||"")} onChange={e=>setEditing({...editing,objectives:e.target.value})} /></label>
          </>
        )}
      </div>
      <label>Description<textarea value={String(editing.description||editing.excerpt||"")} onChange={e=>setEditing({...editing,description:e.target.value,excerpt:e.target.value})} required={kind!=="resources"}/></label>
      <label>Full content<textarea className="cms-content" value={String(editing.content||"")} onChange={e=>setEditing({...editing,content:e.target.value})}/></label>
      {kind=== "causes"&&<div className="cause-photo-upload"><input ref={causeImageInput} type="file" accept="image/jpeg,image/png,image/webp" onChange={e=>{const file=e.target.files?.[0];if(file)void uploadCauseImage(file);e.currentTarget.value="";}}/><button type="button" className="cms-button" onClick={()=>causeImageInput.current?.click()} disabled={uploading}>{uploading?"Uploading…":editing.featuredImage?"Replace cause photo":"Upload cause photo"}</button>{typeof editing.featuredImage=== "string"&&editing.featuredImage&&<img src={editing.featuredImage} alt="Cause preview"/>}</div>}
      {message&&<p className="admin-error">{message}</p>}
      <div className="cms-actions"><button type="submit" className="button-primary" disabled={busy||uploading}>{busy?"Saving…":"Save"}</button><button type="button" className="cms-button secondary" onClick={()=>setOpen(false)}>Cancel</button></div>
    </form>}
    <div className="table-wrap"><table><thead><tr><th>{labels[kind]}</th><th>Status</th><th>Visibility</th><th>Actions</th></tr></thead><tbody>{records.map(record=><tr key={record.id}><td><strong>{record.title}</strong><small>{String(record.location||record.type||record.slug||"")}</small></td><td>{String(record.status||"—")}</td><td><span className={`status ${String(record.publishStatus).toLowerCase()}`}>{record.publishStatus}</span></td><td><div className="cms-row-actions"><button type="button" onClick={()=>{setEditing({...record});setOpen(true);setMessage("");}}>Edit</button><button type="button" className="danger" onClick={()=>remove(record)}>Delete</button></div></td></tr>)}</tbody></table></div>
  </div>;
}

function defaultRecord(kind:Kind):RecordItem{return {id:"",title:"",slug:"",description:"",publishStatus:"PUBLISHED",...(kind=== "causes"?{status:"ACTIVE",targetAmount:500000,featuredImage:null}:kind=== "events"?{status:"UPCOMING",startAt:"",location:"",registrationUrl:""}:kind=== "resources"?{type:"NGO_DOCUMENT",excerpt:"",documentUrl:""}:{location:"",objectives:"",activities:"",outcomes:""})};}
function normalize(kind:Kind,payload:Record<string,unknown>){
  if(kind=== "resources") payload.description=payload.description||payload.excerpt||"";
  if(kind=== "causes") {
    payload.targetAmount=Number(payload.targetAmount||0);
    if(payload.featuredImage===null) payload.featuredImage=undefined;
  }
  return payload;
}