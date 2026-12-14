import Link from "next/link";
import PageHero from "@/components/PageHero";
import { getPublishedPrograms } from "@/lib/site-data";

export const instant = false;
export default async function ProgramsPage() {
  const programs = await getPublishedPrograms();
  return <main><PageHero eyebrow="Our Programs" title="Practical programmes with lasting outcomes." description="Connected education, health, and livelihood work shaped by community needs."/><section className="content-section"><div className="card-grid">{programs.length ? programs.map((program) => <article className="content-card" key={program.id}><h2>{program.title}</h2><p>{program.description}</p><Link href={`/programs/${program.slug}`}>View programme →</Link></article>) : <p>No published programmes are available yet.</p>}</div></section></main>;
}
