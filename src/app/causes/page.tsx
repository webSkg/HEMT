import Link from "next/link";
import PageHero from "@/components/PageHero";
import { getPublishedCauses } from "@/lib/site-data";

export default async function CausesPage() {
  const causes = await getPublishedCauses();
  return <main><PageHero eyebrow="Our Causes" title="Support the needs that shape stronger communities." description="Explore education, health, and livelihood causes led by community priorities."/><section className="content-section"><div className="card-grid">{causes?.length ? causes.map((cause) => <article className="cause-card" key={cause.id}><div className="cause-card-media"/><div className="cause-card-body"><h2>{cause.title}</h2><p>{cause.description}</p><Link href={`/causes/${cause.slug}`} className="button-outline">View cause</Link></div></article>) : <p>{causes ? "No published causes are available yet." : "Causes could not be loaded. Please refresh the page."}</p>}</div></section></main>;
}
