"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ShieldCheck, LockKeyhole, Landmark, Heart, HeartHandshake, Globe2 } from "lucide-react";

declare global {
  interface Window { Razorpay: new (options: Record<string, unknown>) => { open: () => void } }
}

type DonationCause = {
  id: string;
  title: string;
};

export default function DonationForm({ causes = [] }: { causes?: DonationCause[] }) {
  const router = useRouter();
  const [amount,setAmount] = useState(1000);
  const [customAmount,setCustomAmount] = useState("");
  const [name,setName] = useState("");
  const [email,setEmail] = useState("");
  const [phone,setPhone] = useState("");
  const [dedication,setDedication] = useState("");
  const [anonymous,setAnonymous] = useState(false);
  const [consent,setConsent] = useState(false);
  const [message,setMessage] = useState("");
  const [loading,setLoading] = useState(false);
  const [causeId,setCauseId] = useState("");

  const selectedAmount = customAmount ? Number(customAmount) : amount;

  async function loadRazorpay(){
    if(window.Razorpay) return true;
    return new Promise<boolean>((resolve)=>{
      const script=document.createElement("script"); script.src="https://checkout.razorpay.com/v1/checkout.js"; script.onload=()=>resolve(true); script.onerror=()=>resolve(false); document.body.appendChild(script);
    });
  }

  async function submit(event:React.FormEvent){
    event.preventDefault();
    if(!consent){setMessage("Please confirm the donation terms before continuing.");return}
    if(!Number.isFinite(selectedAmount) || selectedAmount < 100){setMessage("Minimum donation amount is ₹100.");return}
    setLoading(true); setMessage("Preparing your secure donation…");
    try{
      const response=await fetch("/api/donations",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({name:anonymous?"Anonymous Donor":(name.trim()||"HEMT Donor"),email:email.trim()||undefined,phone:phone.trim()||undefined,dedication,anonymous,causeId:causeId||undefined,amount:selectedAmount})});
      const result=await response.json();
      if(!response.ok){setMessage(result.error||"The donation service is temporarily unavailable.");setLoading(false);return}
      if(result.demo){setMessage(result.message);setLoading(false);return}
      if(!await loadRazorpay()){setMessage("Unable to load secure checkout. Please try again.");setLoading(false);return}
      const checkout=new window.Razorpay({
        key:result.keyId,
        amount:result.amount,
        currency:result.currency,
        name:"HEMT",
        description:"Donation contribution",
        order_id:result.orderId,
        prefill:{name,email,contact:phone},
        handler:async (payment:Record<string,string>)=>{
          const verification=await fetch("/api/donations/verify",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(payment)});
          if(verification.ok) router.push("/donate/success"); else router.push("/donate/failed");
        },
        modal:{ondismiss:()=>setLoading(false)},
        theme:{color:"#17362c"},
      });
      checkout.open(); setLoading(false);
    }catch{setMessage("Unable to prepare the donation. Please try again.");setLoading(false)}
  }

  const amountCards = [
    {value:500,label:"Helping hand"},
    {value:1000,label:"Most loved"},
    {value:2500,label:"Big heart"},
    {value:5000,label:"Champion"},
  ];

  return (
    <form className="donation-form" onSubmit={submit}>
      <div className="donation-form-head">
        <div><p className="donation-kicker">Give with love</p><h2>Two taps. Real change.</h2></div>
        <span className="secure-badge"><LockKeyhole size={14}/> Secure</span>
      </div>

      <section className="donation-step">
        <div className="step-heading"><span>1</span><strong>Choose a cause</strong><small>One or more</small></div>
        <div className="cause-chips">
          <button type="button" className={!causeId ? "selected" : ""} onClick={()=>setCauseId("")}><Globe2 size={14}/> All causes</button>
          {causes.map((cause)=>(
            <button type="button" className={causeId===cause.id ? "selected" : ""} onClick={()=>setCauseId(cause.id)} key={cause.id}><Heart size={14}/> {cause.title}</button>
          ))}
        </div>
      </section>

      <section className="donation-step">
        <div className="step-heading"><span>2</span><strong>Pick your gift</strong></div>
        <div className="gift-amounts">
          {amountCards.map((item)=>(
            <button type="button" className={!customAmount && amount===item.value ? "selected" : ""} onClick={()=>{setAmount(item.value);setCustomAmount("")}} key={item.value}>
              <b><Heart size={13} fill="currentColor"/> ₹{item.value.toLocaleString("en-IN")}</b>
              <small>{item.label}</small>
            </button>
          ))}
        </div>
        <label className="custom-amount"><span>Other amount ₹</span><input type="number" min="100" step="100" value={customAmount} onChange={e=>setCustomAmount(e.target.value)} placeholder="e.g. 3000" /></label>
      </section>

      <details className="donor-details">
        <summary>Donor details <span>Optional for anonymous giving</span></summary>
        <div className="donor-fields">
          <label>Full name<input value={name} onChange={e=>setName(e.target.value)} placeholder="Your full name" /></label>
          <label>Email address<input type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com" /></label>
          <label>Mobile number<input type="tel" value={phone} onChange={e=>setPhone(e.target.value)} placeholder="Optional" /></label>
          <label>Dedication or message<textarea value={dedication} onChange={e=>setDedication(e.target.value)} placeholder="Optional dedication or message" /></label>
        </div>
      </details>

      <label className="checkbox-label"><input type="checkbox" checked={anonymous} onChange={e=>setAnonymous(e.target.checked)} /> Make this an anonymous donation</label>

      <div className="tax-notice">
        <Landmark size={20}/>
        <div><strong>Tax benefit</strong><p>Donation benefits depend on valid HEMT approvals and applicable law. Keep the official receipt and verify eligibility with the latest certificate.</p></div>
      </div>

      <label className="checkbox-label consent-label">
        <input type="checkbox" checked={consent} onChange={e=>setConsent(e.target.checked)} />
        <span>I agree to the <Link href="/resources/donation-policy">Donation Policy</Link>, <Link href="/resources/refund-cancellation">Refund Policy</Link>, and <Link href="/resources/privacy-policy">Privacy Policy</Link>.</span>
      </label>

      <button className="button-main donation-submit" type="submit" disabled={loading}>
        <HeartHandshake size={18}/>{loading?"Preparing…":`Donate ₹${selectedAmount ? selectedAmount.toLocaleString("en-IN") : "0"}`}
      </button>

      {message&&<p className="form-message">{message}</p>}

      <div className="payment-trust"><ShieldCheck size={16}/><span>Secure payments by Razorpay. HEMT does not store card or banking details.</span></div>
    </form>
  );
}
