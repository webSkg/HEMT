import fs from "node:fs/promises";
import path from "node:path";
import Link from "next/link";

export const instant = false;

export default async function OurWorkPage() {
  const file = await fs.readFile(path.join(process.cwd(), "data", "site-content.json"), "utf8");
  const content = JSON.parse(file);

  return (
    <main>
      <section className="inner-hero">
        <p className="eyebrow">Our work</p>
        <h1>Local knowledge.<br /><em>Shared progress.</em></h1>
        <p>We focus on connected programs that respond to real needs and remain shaped by the communities we serve.</p>
      </section>
      <section className="section work-list">
        {content.programs.map((program: {title:string;text:string;detail:string}, index:number) => (
          <article key={program.title}>
            <div className="program-number">0{index + 1}</div>
            <div><h2>{program.title}</h2><p>{program.text}</p></div>
            <div className="work-detail"><span>{program.detail}</span><Link href="/donate">Support this work →</Link></div>
          </article>
        ))}
      </section>
    </main>
  );
}
