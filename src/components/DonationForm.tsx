"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { ShieldCheck, LockKeyhole, Landmark, Heart, HeartHandshake, Globe2, QrCode, CreditCard, Building2, Copy, Check, ExternalLink } from "lucide-react";

declare global {
  interface Window { Razorpay: new (options: Record<string, unknown>) => { open: () => void } }
}

type DonationCause = {
  id: string;
  title: string;
};

type PaymentMode = "RAZORPAY" | "UPI_QR" | "BANK_TRANSFER";
type ManualDonation = { donationId: string; reference: string; amount: number; paymentMode: "UPI_QR" | "BANK_TRANSFER" };

const UPI_ID = "savethehope01@idfcbank";
const BANK_DETAILS = [
  ["Account name", "HEALTH AND EDUCATIONAL MANAGEMENT TRUST"],
  ["Account number", "201011461828"],
  ["IFSC", "INDB0000544"],
  ["Bank", "INDUSIND BANK"],
  ["Branch", "NEW DELHI - IP EXTENSION"],
] as const;

export default function DonationForm({ causes = [], initialCauseId = "" }: { causes?: DonationCause[]; initialCauseId?: string }) {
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
  const [causeId,setCauseId] = useState(initialCauseId);
  const [pan,setPan] = useState("");
  const [paymentMode,setPaymentMode] = useState<PaymentMode>("RAZORPAY");
  const [manualDonation,setManualDonation] = useState<ManualDonation|null>(null);
  const [qrResult,setQrResult] = useState<{uri:string;dataUrl:string}|null>(null);
  const [paymentComplete,setPaymentComplete] = useState(false);
  const [copied,setCopied] = useState("");
  const [transactionReference,setTransactionReference] = useState("");
  const [referenceSaved,setReferenceSaved] = useState(false);

  const selectedAmount = customAmount ? Number(customAmount) : amount;

  const upiUri = manualDonation?.paymentMode === "UPI_QR"
    ? `upi://pay?${new URLSearchParams({ pa: UPI_ID, pn: "HEALTH AND EDUCATIONAL MANAGEMENT TRUST", am: manualDonation.amount.toFixed(2), cu: "INR", tn: manualDonation.reference })}`
    : "";

  useEffect(() => {
    let active = true;
    if (!upiUri) return;
    QRCode.toDataURL(upiUri, { width: 300, margin: 2, errorCorrectionLevel: "M", color: { dark: "#12372c", light: "#ffffff" } })
      .then((dataUrl) => { if (active) setQrResult({uri:upiUri,dataUrl}); })
      .catch(() => { if (active) setQrResult({uri:upiUri,dataUrl:""}); });
    return () => { active = false; };
  }, [upiUri]);

  async function copyValue(label:string,value:string) {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(label);
      window.setTimeout(() => setCopied(""), 1800);
    } catch {
      setMessage("Copy is unavailable in this browser. You can select and copy the details manually.");
    }
  }

  async function submitTransactionReference(){
    if(!manualDonation)return;
    const reference=transactionReference.trim();
    if(reference.length<6){setMessage("Enter the UPI UTR or bank reference (at least 6 characters).");return}
    setLoading(true);setMessage("");
    try{
      const response=await fetch("/api/donations/manual/reference",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({donationId:manualDonation.donationId,paymentReference:reference})});
      const result=await response.json().catch(()=>null);
      if(!response.ok){setMessage(result?.error||"Unable to save the transaction reference.");return}
      setReferenceSaved(true);setMessage("Transaction reference saved. Payment still requires HEMT verification.");
    }catch{setMessage("Unable to save the transaction reference. Please try again.")}
    finally{setLoading(false)}
  }

  async function loadRazorpay(){
    if(window.Razorpay) return true;
    return new Promise<boolean>((resolve)=>{
      const script=document.createElement("script"); script.src="https://checkout.razorpay.com/v1/checkout.js"; script.onload=()=>resolve(true); script.onerror=()=>resolve(false); document.body.appendChild(script);
    });
  }

  async function submit(event:React.FormEvent){
    event.preventDefault();
    if(!consent){setMessage("Please confirm the donation terms before continuing.");return}
    if(!Number.isFinite(selectedAmount) || selectedAmount < 1){setMessage("Minimum donation amount is ₹1.");return}
    if(paymentMode!=="RAZORPAY" && name.trim().length<2){setMessage("Please enter your full name for a direct bank or UPI donation.");return}
    setLoading(true); setMessage(paymentMode==="RAZORPAY"?"Preparing your secure donation…":"Saving your details and preparing payment instructions…");
    try{
      const manual=paymentMode!=="RAZORPAY";
      const response=await fetch(manual?"/api/donations/manual":"/api/donations",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({name:anonymous?"Anonymous Donor":(name.trim()||"HEMT Donor"),email:email.trim()||undefined,phone:phone.trim()||undefined,pan:pan.trim()||undefined,dedication,anonymous:manual?false:anonymous,causeId:causeId||undefined,amount:selectedAmount,...(manual?{paymentMode}:{})})});
      const result=await response.json().catch(()=>null);
      if(!response.ok){setMessage(result.error||"The donation service is temporarily unavailable.");setLoading(false);return}
      if(manual){setManualDonation({donationId:result.donationId,reference:result.reference,amount:result.amount,paymentMode:result.paymentMode});setPaymentComplete(false);setMessage("");setLoading(false);return}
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

  function choosePaymentMode(mode:PaymentMode){
    setPaymentMode(mode);
    if(mode!=="RAZORPAY")setAnonymous(false);
    setMessage("");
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
        <label className="custom-amount"><span>Other amount ₹</span><input type="number" min="1" step="1" value={customAmount} onChange={e=>setCustomAmount(e.target.value)} placeholder="e.g. 3000" /></label>
      </section>

      <section className="donation-step payment-method-step">
        <div className="step-heading"><span>3</span><strong>Choose how to pay</strong></div>
        <div className="payment-methods" role="radiogroup" aria-label="Payment method">
          <button type="button" role="radio" aria-checked={paymentMode==="RAZORPAY"} className={paymentMode==="RAZORPAY"?"selected":""} onClick={()=>choosePaymentMode("RAZORPAY")}><CreditCard size={19}/><span><strong>Secure gateway</strong><small>Cards, UPI &amp; more</small></span></button>
          <button type="button" role="radio" aria-checked={paymentMode==="UPI_QR"} className={paymentMode==="UPI_QR"?"selected":""} onClick={()=>choosePaymentMode("UPI_QR")}><QrCode size={19}/><span><strong>Scan UPI QR</strong><small>Pay with any UPI app</small></span></button>
          <button type="button" role="radio" aria-checked={paymentMode==="BANK_TRANSFER"} className={paymentMode==="BANK_TRANSFER"?"selected":""} onClick={()=>choosePaymentMode("BANK_TRANSFER")}><Building2 size={19}/><span><strong>Bank transfer</strong><small>NEFT / IMPS / RTGS</small></span></button>
        </div>
      </section>

      <details className="donor-details" open>
        <summary>Donor details <span>{paymentMode==="RAZORPAY"&&anonymous?"Optional for anonymous giving":"Name required for direct payment"}</span></summary>
        <div className="donor-fields">
          <label>Full name<input value={name} onChange={e=>setName(e.target.value)} placeholder="Your full name" required={paymentMode!=="RAZORPAY"} /></label>
          <label>Email address<input type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com" /></label>
          <label>Mobile number<input type="tel" value={phone} onChange={e=>setPhone(e.target.value)} placeholder="Optional" /></label>
          <label>PAN <span className="pan-field-note">Optional · needed only for eligible tax receipts</span><input value={pan} onChange={e=>setPan(e.target.value.toUpperCase().replace(/\s/g,""))} placeholder="ABCDE1234F" autoComplete="off" maxLength={10} pattern="[A-Za-z]{5}[0-9]{4}[A-Za-z]" title="Enter a valid 10-character PAN, or leave blank." /><span className="pan-privacy-note">If provided, PAN is encrypted before database storage and displayed only in masked form to HEMT admins.</span></label>
          <label>Dedication or message<textarea value={dedication} onChange={e=>setDedication(e.target.value)} placeholder="Optional dedication or message" /></label>
        </div>
      </details>

      {paymentMode==="RAZORPAY"&&<label className="checkbox-label"><input type="checkbox" checked={anonymous} onChange={e=>setAnonymous(e.target.checked)} /> Make this an anonymous donation</label>}

      <div className="tax-notice">
        <Landmark size={20}/>
        <div><strong>Tax benefit</strong><p>Donation benefits depend on valid HEMT approvals and applicable law. Keep the official receipt and verify eligibility with the latest certificate.</p></div>
      </div>

      <label className="checkbox-label consent-label">
        <input type="checkbox" checked={consent} onChange={e=>setConsent(e.target.checked)} />
        <span>I agree to the <Link href="/resources/donation-policy">Donation Policy</Link>, <Link href="/resources/refund-cancellation">Refund Policy</Link>, and <Link href="/resources/privacy-policy">Privacy Policy</Link>.</span>
      </label>

      <button className="button-main donation-submit" type="submit" disabled={loading||Boolean(manualDonation)}>
        <HeartHandshake size={18}/>{loading?"Preparing…":manualDonation?"Payment details ready":paymentMode==="RAZORPAY"?`Donate ₹${selectedAmount ? selectedAmount.toLocaleString("en-IN") : "0"}`:`Continue to ${paymentMode==="UPI_QR"?"UPI QR":"bank transfer"} · ₹${selectedAmount ? selectedAmount.toLocaleString("en-IN") : "0"}`}
      </button>

      {message&&<p className="form-message">{message}</p>}

      {manualDonation&&<section className="manual-payment-panel" aria-live="polite">
        <div className="manual-payment-heading"><span className="manual-payment-icon">{manualDonation.paymentMode==="UPI_QR"?<QrCode size={20}/>:<Building2 size={20}/>}</span><div><p>{paymentComplete?"Payment details saved":"Your payment instructions"}</p><h3>₹{manualDonation.amount.toLocaleString("en-IN")}</h3></div><span className="pending-badge">Pending verification</span></div>
        <p className="manual-payment-reference">Donation reference <strong>{manualDonation.reference}</strong><button type="button" className="copy-detail" onClick={()=>void copyValue("reference",manualDonation.reference)} aria-label="Copy donation reference">{copied==="reference"?<Check size={16}/>:<Copy size={16}/>}</button></p>
        {manualDonation.paymentMode==="UPI_QR"&&<div className="upi-payment-details">
          {qrResult?.uri===upiUri&&qrResult.dataUrl?<img className="upi-qr-image" src={qrResult.dataUrl} alt={`UPI payment QR for ₹${manualDonation.amount.toLocaleString("en-IN")}`}/>:<div className="upi-qr-loading">Preparing secure QR…</div>}
          <div className="upi-payee-details"><span>UPI ID</span><strong>{UPI_ID}</strong><button type="button" className="copy-detail" onClick={()=>void copyValue("upi",UPI_ID)}>{copied==="upi"?<Check size={16}/>:<><Copy size={15}/> Copy UPI ID</>}</button><p>Scan from another device, or open your UPI app on this phone. Confirm the beneficiary name and amount in your UPI app before paying.</p><a className="upi-app-link" href={upiUri}><ExternalLink size={16}/> Open UPI app</a></div>
        </div>}
        {manualDonation.paymentMode==="BANK_TRANSFER"&&<div className="bank-payment-details"><p className="bank-details-title">Transfer to HEMT’s bank account</p>{BANK_DETAILS.map(([label,value])=><div className="bank-detail-row" key={label}><span>{label}</span><strong>{value}</strong>{(label==="Account number"||label==="IFSC")&&<button type="button" className="copy-detail" onClick={()=>void copyValue(label,value)} aria-label={`Copy ${label}`}>{copied===label?<Check size={16}/>:<Copy size={16}/>}</button>}</div>)}<p className="bank-reference-hint">Add <strong>{manualDonation.reference}</strong> as the transfer remarks / narration.</p></div>}
        <div className="manual-utr-form"><label htmlFor="donation-utr">UPI UTR / bank transaction reference <span>Optional but helps HEMT reconcile your payment</span></label><div><input id="donation-utr" value={transactionReference} onChange={(event)=>setTransactionReference(event.target.value)} placeholder="Enter transaction reference" minLength={6} maxLength={80} disabled={referenceSaved}/><button type="button" className="copy-detail" onClick={()=>void submitTransactionReference()} disabled={loading||referenceSaved}>{referenceSaved?<><Check size={15}/> Saved</>:loading?"Saving…":"Submit reference"}</button></div></div>
        <p className="payment-verification-note"><ShieldCheck size={16}/> Your donation is recorded as pending. HEMT will verify the credit against its bank statement before marking it paid or issuing a receipt. A screenshot or this confirmation does not itself verify payment.</p>
        {!paymentComplete?<button className="manual-payment-done" type="button" onClick={()=>setPaymentComplete(true)}>I have completed the transfer</button>:<p className="manual-payment-thanks" role="status">Thank you. Your payment is awaiting HEMT verification.</p>}
        <button type="button" className="start-another-donation" onClick={()=>{setManualDonation(null);setPaymentComplete(false);setReferenceSaved(false);setTransactionReference("");setMessage("");}}>Start another donation</button>
      </section>}

      <div className="payment-trust"><ShieldCheck size={16}/><span>{paymentMode==="RAZORPAY"?"Secure payments by Razorpay. HEMT does not store card or banking details.":"Manual transfers remain pending until HEMT verifies receipt in its bank account."} PAN is encrypted before storage and is never shown in full.</span></div>
    </form>
  );
}
