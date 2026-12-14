"use client";

import { Send, ShieldCheck } from "lucide-react";
import { useState } from "react";

export default function ContactForm() {
  const [name,setName]=useState("");
  const [email,setEmail]=useState("");
  const [phone,setPhone]=useState("");
  const [location,setLocation]=useState("");
  const [subject,setSubject]=useState("");
  const [message,setMessage]=useState("");
  const [status,setStatus]=useState("");
  const [loading,setLoading]=useState(false);

  async function submit(event:React.FormEvent) {
    event.preventDefault();
    setLoading(true); setStatus("Sending…");
    try {
      const response=await fetch("/api/contact",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({name,email,phone,subject:subject||"Website enquiry",message:`Location / City: ${location||"Not provided"}\n\n${message}`})});
      const data=await response.json();
      if(response.ok){setStatus(data.message);setName("");setEmail("");setPhone("");setLocation("");setSubject("");setMessage("");}
      else setStatus(data.error||"Unable to send the message.");
    } catch {setStatus("Unable to send the message. Please try WhatsApp instead.");}
    finally {setLoading(false);}
  }

  return (
    <form className="contact-form" onSubmit={submit}>
      <h2>Send Us A Message</h2>
      <label className="contact-full">Your name *<input value={name} onChange={e=>setName(e.target.value)} required placeholder="Enter your full name" /></label>
      <div className="contact-form-row">
        <label>Email address *<input type="email" value={email} onChange={e=>setEmail(e.target.value)} required placeholder="you@example.com" /></label>
        <label>Phone number<input type="tel" value={phone} onChange={e=>setPhone(e.target.value)} placeholder="+91 00000 00000" /></label>
      </div>
      <label className="contact-full">Your location / city<input value={location} onChange={e=>setLocation(e.target.value)} placeholder="e.g. Mumbai, Maharashtra" /></label>
      <label className="contact-full">How can we help you? *
        <select value={subject} onChange={e=>setSubject(e.target.value)} required>
          <option value="">Please select an enquiry type</option>
          <option value="CSR partnership">CSR partnership</option>
          <option value="Volunteer opportunity">Volunteer opportunity</option>
          <option value="Donation information">Donation information</option>
          <option value="Job opportunity">Job opportunity</option>
          <option value="Programme information">Programme information</option>
          <option value="General enquiry">General enquiry</option>
        </select>
      </label>
      <label className="contact-full">Your message *<textarea value={message} onChange={e=>setMessage(e.target.value)} required minLength={10} placeholder="Please describe your enquiry..." /></label>
      <button className="contact-submit" type="submit" disabled={loading}><Send size={16}/>{loading?"Sending…":"Send Message"}</button>
      {status&&<p className="contact-form-status"><ShieldCheck size={15}/>{status}</p>}
    </form>
  );
}
