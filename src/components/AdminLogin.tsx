"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LockKeyhole } from "lucide-react";

export default function AdminLogin() {
  const router = useRouter();
  const [email,setEmail] = useState("");
  const [password,setPassword] = useState("");
  const [error,setError] = useState("");
  const [loading,setLoading] = useState(false);

  async function submit(event:React.FormEvent){
    event.preventDefault(); setLoading(true); setError("");
    try {
      const response=await fetch("/api/admin/login",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({email:email.trim().toLowerCase(),password})});
      const data=await response.json().catch(()=>null);
      if(!response.ok){setError(data?.error||"Unable to sign in. Please try again.");return}
      router.replace("/admin/dashboard"); router.refresh();
    } catch {
      setError("Could not reach the sign-in service. Check that the site is running and try again.");
    } finally {
      setLoading(false);
    }
  }

  return <main className="admin-login"><form onSubmit={submit}><span className="brand-symbol" style={{marginBottom:18}}><LockKeyhole size={20}/></span><p className="eyebrow">Private access</p><h1>HEMT Administration</h1><label>Email address<input type="email" value={email} onChange={e=>setEmail(e.target.value)} required /></label><label>Password<input type="password" value={password} onChange={e=>setPassword(e.target.value)} required /></label>{error&&<p className="admin-error">{error}</p>}<button className="button-main full" disabled={loading} type="submit">{loading?"Signing in…":"Sign in"}</button></form></main>;
}
