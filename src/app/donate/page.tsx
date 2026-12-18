import DonationForm from "@/components/DonationForm";
import { getPublishedCauses } from "@/lib/site-data";
import { Landmark, Users, LockKeyhole, Globe2 } from "lucide-react";
import "./donate.css";


export default async function DonatePage({ searchParams }: { searchParams: Promise<{ cause?: string }> }) {
  const params = await searchParams;
  const causes = await getPublishedCauses();
  const initialCauseId = causes?.some((cause) => cause.id === params.cause) ? params.cause ?? "" : "";

  return (
    <main className="donate-page">
      <section className="donation-section">
        <div className="donation-layout">
          <div className="donation-showcase">
            <div className="donation-badges">
              <span><Globe2 size={14}/> Based in New Delhi</span>
              <span><Users size={14}/> Serving communities since 2014</span>
            </div>

            <h1>Give today.<br/><em>See it work tomorrow.</em></h1>
            <p className="donation-lead">Support education, health, clean water, and community relief through HEMT. Give securely and receive an official receipt for eligible contributions.</p>

            <div className="donation-photo" role="img" aria-label="Community members supporting local programmes">
              <div className="donation-photo-hill one" />
              <div className="donation-photo-hill two" />
              <div className="donation-photo-mark"><span>HEMT</span><strong>Community-led impact</strong></div>
            </div>

            <div className="donation-stats">
              <div><span className="stat-icon"><Landmark size={18}/></span><strong>80G</strong><small>Tax benefit subject to approval</small></div>
              <div><span className="stat-icon"><Users size={18}/></span><strong>HEMT</strong><small>Community programmes</small></div>
              <div><span className="stat-icon"><LockKeyhole size={18}/></span><strong>Secure</strong><small>Verified payment flow</small></div>
            </div>
          </div>

          {!causes && <p role="alert">Individual causes could not be loaded. Refresh the page to try again or donate to all causes.</p>}
          <DonationForm causes={(causes ?? []).map((cause)=>({id:cause.id,title:cause.title}))} initialCauseId={initialCauseId}/>
        </div>
      </section>
    </main>
  );
}
