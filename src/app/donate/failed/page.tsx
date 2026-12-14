import PageHero from "@/components/PageHero";
import Link from "next/link";
export default function DonationFailed(){return <main><PageHero eyebrow="Payment unsuccessful" title="Your donation was not completed." description="No successful payment has been confirmed. You may safely try again."/><section className="content-section"><article className="content-card"><h2>Try again</h2><p>If a payment was interrupted or rejected, return to the donation page and submit a new secure order.</p><Link className="button-main" href="/donate">Return to donation</Link></article></section></main>}
