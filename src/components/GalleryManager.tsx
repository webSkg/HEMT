"use client";

import { useRef, useState } from "react";

type GalleryItem={id?:string;title?:string;url:string;thumbnailUrl?:string;altText?:string;type:"IMAGE"|"VIDEO"|"DOCUMENT";causeId?:string|null;sortOrder:number};
type Gallery={id:string;title:string;slug:string;description?:string|null;publishStatus:"DRAFT"|"PUBLISHED"|"ARCHIVED";items:GalleryItem[]};
type Cause={id:string;title:string};

export default function GalleryManager({galleries,causes,onChanged}:{galleries:Gallery[];causes:Cause[];onChanged:()=>void}){
  const [open,setOpen]=useState(false);
  const [editing,setEditing]=useState<(Gallery & {deletedItemIds:string[]})|null>(null);
  const [busy,setBusy]=useState(false);
  const [uploading,setUploading]=useState(false);
  const [manualSlug, setManualSlug] = useState(false);
  const [message,setMessage]=useState("");
  const fileRef=useRef<HTMLInputElement>(null);

  function startNew(){setManualSlug(false);setEditing({id:"",title:"",slug:"",description:"",publishStatus:"PUBLISHED",items:[],deletedItemIds:[]});setOpen(true);setMessage("");}
  function edit(gallery:Gallery){setManualSlug(true);setEditing({...gallery,deletedItemIds:[]});setOpen(true);setMessage("");}

  async function uploadFile(file:File){if(!editing)return;setUploading(true);setMessage("");const form=new FormData();form.append("file",file);form.append("altText",editing.title||file.name);const response=await fetch("/api/admin/media/upload",{method:"POST",body:form});const result=await response.json().catch(()=>null);if(response.ok&&result?.media){const item:GalleryItem={title:file.name.replace(/\.[^.]+$/,"").replace(/[-_]/g," "),url:result.media.secureUrl||result.media.url,thumbnailUrl:result.media.secureUrl||result.media.url,altText:result.media.altText||editing.title||file.name,type:"IMAGE",causeId:"",sortOrder:editing.items.length};setEditing({...editing,items:[...editing.items,item]});}else setMessage(result?.error||"Photo upload failed.");setUploading(false);}

  async function save(event:React.FormEvent){event.preventDefault();if(!editing)return;setBusy(true);setMessage("");const method=editing.id?"PUT":"POST";const url=editing.id?`/api/admin/gallery?id=${encodeURIComponent(editing.id)}`:"/api/admin/gallery";const payload={title:editing.title,slug:editing.slug,description:editing.description||"",publishStatus:editing.publishStatus,items:editing.items.map((item,index)=>({...item,causeId:item.causeId||null,sortOrder:Number(item.sortOrder||index)})),deletedItemIds:editing.deletedItemIds};const response=await fetch(url,{method,headers:{"Content-Type":"application/json"},body:JSON.stringify(payload)});if(!response.ok){const result=await response.json().catch(()=>null);setMessage(result?.error||"Unable to save gallery.");}else{setOpen(false);setEditing(null);onChanged();}setBusy(false);}

  async function remove(gallery:Gallery){if(!confirm(`Delete gallery "${gallery.title}"?`))return;const response=await fetch(`/api/admin/gallery?id=${encodeURIComponent(gallery.id)}`,{method:"DELETE"});if(response.ok)onChanged();}

  return <div className="gallery-manager">
    <div className="cms-toolbar"><div><p className="eyebrow">Website media</p><h2>Photo Galleries</h2></div><button type="button" className="button-primary" onClick={startNew}>+ Add Gallery</button></div>
    {open&&editing&&<form className="cms-form gallery-form" onSubmit={save}>
      <div className="cms-form-grid">
        <label>Gallery title<input value={editing.title} onChange={e=>setEditing({...editing,title:e.target.value,slug:manualSlug ? editing.slug : e.target.value.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"")})} required /></label>
        <label>Slug<input value={editing.slug} onChange={e=>{setManualSlug(true);setEditing({...editing,slug:e.target.value.toLowerCase().replace(/[^a-z0-9]+/g,"-")});}} required /></label>
        <label>Visibility<select value={editing.publishStatus} onChange={e=>setEditing({...editing,publishStatus:e.target.value as Gallery["publishStatus"]})}><option>DRAFT</option><option>PUBLISHED</option><option>ARCHIVED</option></select></label>
      </div>
      <label>Gallery description<textarea value={editing.description||""} onChange={e=>setEditing({...editing,description:e.target.value})}/></label>
      <div className="gallery-upload">
        <input ref={fileRef} type="file" accept="image/*,video/*" onChange={e=>{const file=e.target.files?.[0];if(file)void uploadFile(file);e.target.value="";}} />
        <button type="button" className="cms-button" onClick={()=>fileRef.current?.click()} disabled={uploading}>{uploading?"Uploading…":"+ Upload photo or video"}</button>
      </div>
      {editing.items.length>0&&<div className="gallery-item-editor">{editing.items.map((item,index)=><article key={item.id||`${item.url}-${index}`} className="gallery-item-card">
        <div className="gallery-item-preview">{item.type!=="VIDEO"?<img src={item.thumbnailUrl||item.url} alt={item.altText||item.title||"Gallery photo"}/>:<video src={item.url} controls/>}</div>
        <div className="gallery-item-fields">
          <label>Photo title<input value={item.title||""} onChange={e=>setEditing({...editing,items:editing.items.map((row,rowIndex)=>rowIndex===index?{...row,title:e.target.value}:row)})}/></label>
          <label>Alternative text<input value={item.altText||""} onChange={e=>setEditing({...editing,items:editing.items.map((row,rowIndex)=>rowIndex===index?{...row,altText:e.target.value}:row)})}/></label>
          <label>Related cause<select value={item.causeId||""} onChange={e=>setEditing({...editing,items:editing.items.map((row,rowIndex)=>rowIndex===index?{...row,causeId:e.target.value||null}:row)})}><option value="">No specific cause</option>{causes.map(cause=><option value={cause.id} key={cause.id}>{cause.title}</option>)}</select></label>
          <div className="gallery-item-row"><label>Type<select value={item.type} onChange={e=>setEditing({...editing,items:editing.items.map((row,rowIndex)=>rowIndex===index?{...row,type:e.target.value as GalleryItem["type"]}:row)})}><option>IMAGE</option><option>VIDEO</option><option>DOCUMENT</option></select></label><label>Order<input type="number" min="0" value={item.sortOrder} onChange={e=>setEditing({...editing,items:editing.items.map((row,rowIndex)=>rowIndex===index?{...row,sortOrder:Number(e.target.value)}:row)})}/></label></div>
          <button type="button" className="cms-button danger" onClick={()=>setEditing({...editing,deletedItemIds:item.id?[...editing.deletedItemIds,item.id]:editing.deletedItemIds,items:editing.items.filter((_,rowIndex)=>rowIndex!==index)})}>Remove photo</button>
        </div>
      </article>)}</div>}
      {message&&<p className="admin-error">{message}</p>}
      <div className="cms-actions"><button type="submit" className="button-primary" disabled={busy||uploading}>{busy?"Saving…":"Save Gallery"}</button><button type="button" className="cms-button secondary" onClick={()=>setOpen(false)}>Cancel</button></div>
    </form>}
    <div className="gallery-list">{galleries.map(gallery=><article key={gallery.id} className="gallery-list-card"><div className="gallery-list-cover">{gallery.items[0]?.url?<img src={gallery.items[0].url} alt={gallery.items[0].altText||gallery.title}/>:<span>No photos</span>}</div><div><h3>{gallery.title}</h3><p>{gallery.description||"No description"}</p><small>{gallery.items.length} photos · {gallery.publishStatus}</small></div><div className="cms-row-actions"><button type="button" onClick={()=>edit(gallery)}>Edit</button><button type="button" className="danger" onClick={()=>remove(gallery)}>Delete</button></div></article>)}</div>
  </div>;
}