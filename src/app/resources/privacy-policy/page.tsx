import PageHero from "@/components/PageHero";

export default function PrivacyPolicyPage() {
	return (
		<main>
			<PageHero eyebrow="Legal" title="Privacy Policy" description="How HEMT handles information submitted through this website." />
			<section className="content-section">
				<article className="content-card">
					<h2>Data collection</h2>
					<p>HEMT may collect names, contact details, donation details, payment references, and message content submitted through its forms for donation administration, payment reconciliation, compliance, and communication.</p>
					<h2>Optional PAN information</h2>
					<p>If you choose to provide a PAN for an eligible donation receipt, it is encrypted before database storage. HEMT administrators see only its final four characters in the donation dashboard. Provide PAN only when needed for an applicable receipt and tax treatment.</p>
					<h2>Payment security</h2>
					<p>Card and payment-instrument details entered in Razorpay are processed by Razorpay and are not stored by HEMT. UPI and bank transfers are paid directly to the account shown on the donation page; HEMT stores the donation details and any UTR or bank reference you submit so the payment can be reconciled. A manual payment is not treated as verified until HEMT confirms the credit.</p>
					<h2>Data handling</h2>
					<p>Access to donor records is restricted to authorized administration. HEMT should retain and use personal information only as needed for donation administration, applicable legal obligations, and the purposes described above.</p>
				</article>
			</section>
		</main>
	);
}
