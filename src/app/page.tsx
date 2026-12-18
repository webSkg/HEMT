import Link from "next/link";
import { ShieldCheck, Landmark, FileCheck2 } from "lucide-react";
import { getPublishedCauses, getPublishedPrograms, getPublishedEvents } from "@/lib/site-data";


export default async function Home() {
	const [causes, programs, events] = await Promise.all([
		getPublishedCauses(),
		getPublishedPrograms(),
		getPublishedEvents(),
	]);

	return (
		<main className="home-page">
			<section className="hero-premium">
				<div className="hero-copy">
					<p className="eyebrow">Environment, health &amp; education</p>
					<h1>
						Creating dignity through <em>lasting change.</em>
					</h1>
					<p className="hero-description">
						HEMT works with communities across India to expand access to education, essential health
						support, and sustainable livelihoods.
					</p>
					<div className="hero-actions">
						<Link href="/donate" className="button-main">
							Donate to HEMT
						</Link>
						<Link href="/about" className="button-outline">
							See what we do
						</Link>
					</div>
					<div className="hero-trust">
						<span>
							<ShieldCheck size={18} />
							Secure payments
						</span>
						<span>
							<Landmark size={18} />
							80G tax benefit
						</span>
						<span>
							<FileCheck2 size={18} />
							Receipt by email
						</span>
					</div>
				</div>
				<div
					className="hero-visual"
					aria-label="HEMT community impact illustration"
				>
					<div className="hero-visual-card">
						<span>Community-led</span>
						<strong>Education · Health · Livelihoods</strong>
					</div>
				</div>
			</section>

			<section className="stats-strip">
				<div className="stats-grid">
					<div className="stat-item">
						<strong>{causes?.length ?? "—"}</strong>
						<span>Published causes</span>
					</div>
					<div className="stat-item">
						<strong>{programs.length}</strong>
						<span>Community programmes</span>
					</div>
					<div className="stat-item">
						<strong>{events.length}</strong>
						<span>Published events</span>
					</div>
					<div className="stat-item">
						<strong>80G</strong>
						<span>Tax benefit subject to approval</span>
					</div>
				</div>
			</section>

			<section className="cause-section">
				<div className="section-heading-row">
					<div>
						<p className="eyebrow">What we work on</p>
						<h2>Campaigns you can support today</h2>
					</div>
					<Link href="/causes" className="section-link">
						See all causes →
					</Link>
				</div>
				<div className="campaign-grid">
					{causes?.length
						? causes.slice(0, 6).map((cause) => {
								const target = Number(cause.targetAmount);
								const raised = Number(cause.raisedAmount);
								const progress =
									target > 0
										? Math.min(100, Math.round((raised / target) * 100))
										: 0;
								return (
									<article className="campaign-card" key={cause.id}>
										<div className="campaign-media">
											{typeof cause.featuredImage === "string" && cause.featuredImage ? <img src={cause.featuredImage} alt={cause.title} /> : null}
											<span>{cause.status}</span>
										</div>
										<div className="campaign-body">
											<p className="campaign-category">Community cause</p>
											<h3>{cause.title}</h3>
											<p>{cause.description}</p>
											<div className="campaign-progress">
												<div>
													<strong>₹{raised.toLocaleString("en-IN")}</strong>
													<span>raised</span>
												</div>
												<b>{progress}%</b>
											</div>
											<div className="progress-track">
												<span style={{ width: `${progress}%` }} />
											</div>
											<Link
												href={`/donate?cause=${cause.id}`}
												className="campaign-donate"
											>
												Support this cause
											</Link>
										</div>
									</article>
								);
						  })
						: causes ? "No published causes are available yet." : "Causes could not be loaded. Please refresh the page."}
				</div>
			</section>

			<section className="giving-steps">
				<div className="giving-head">
					<p className="eyebrow light">How it works</p>
					<h2>Give with clarity in four simple steps.</h2>
				</div>
				<div className="giving-grid">
					<article>
						<b>1</b>
						<h3>Choose a cause</h3>
						<p>Support education, health, livelihoods, or give where needed most.</p>
					</article>
					<article>
						<b>2</b>
						<h3>Pay securely</h3>
						<p>Use Razorpay for supported UPI, card, net banking, and wallet options.</p>
					</article>
					<article>
						<b>3</b>
						<h3>Receive confirmation</h3>
						<p>Payment status is confirmed by the backend, not only by the browser.</p>
					</article>
					<article>
						<b>4</b>
						<h3>Follow the impact</h3>
						<p>
							Approved reports and updates keep supporters connected to programme progress.
						</p>
					</article>
				</div>
			</section>

			<section className="impact-band">
				<div className="impact-band-inner">
					<div>
						<p className="eyebrow light">Live impact</p>
						<h2>Progress measured in stronger communities.</h2>
					</div>
					<div>
						<p>
							HEMT brings local knowledge, transparent reporting, and accountable programme delivery
							together.
						</p>
						<Link href="/about" className="button-main">
							Our approach
						</Link>
					</div>
				</div>
			</section>

			<section className="action-section">
				<div className="section-heading-row">
					<div>
						<p className="eyebrow">Get involved</p>
						<h2>There is more than one way to help.</h2>
					</div>
				</div>
				<div className="action-grid">
					<Link href="/donate">
						<strong>Donate</strong>
						<span>One-time support for a cause or community need →</span>
					</Link>
					<Link href="/about">
						<strong>Volunteer</strong>
						<span>Share time, skills, and local knowledge →</span>
					</Link>
					<Link href="/programs">
						<strong>Explore programmes</strong>
						<span>Understand education, health, and livelihood work →</span>
					</Link>
					<Link href="/contact">
						<strong>Partner with HEMT</strong>
						<span>Discuss community and institutional collaboration →</span>
					</Link>
				</div>
			</section>

			<section className="faq-section">
				<div>
					<p className="eyebrow">Questions</p>
					<h2>Frequently asked questions</h2>
				</div>
				<div className="faq-list">
					<details>
						<summary>Are donations eligible for 80G tax benefits?</summary>
						<p>
							Eligibility depends on HEMT holding a valid 80G approval for the relevant financial
							year and the donor satisfying applicable Income Tax rules. Verify the latest
							certificate before claiming any deduction.
						</p>
					</details>
					<details>
						<summary>How are donations processed?</summary>
						<p>
							Orders are created by the server. Payment signatures are verified before a donation
							is marked successful.
						</p>
					</details>
					<details>
						<summary>Can I choose a specific cause?</summary>
						<p>
							Yes. When cause selection is available, donations can be associated with a published
							cause through the donation form or payment flow.
						</p>
					</details>
					<details>
						<summary>How do I receive a donation receipt?</summary>
						<p>
							A verified successful payment can be used to generate an official receipt through the
							administration and finance process.
						</p>
					</details>
				</div>
			</section>
		</main>
	);
}
