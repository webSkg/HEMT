import fs from "node:fs/promises";
import path from "node:path";
import Link from "next/link";

type ContentPageProps = { pageKey: string; cards?: string[] };

export default async function ContentPage({ pageKey, cards }: ContentPageProps) {
  const file = await fs.readFile(path.join(process.cwd(), "data", "site-content.json"), "utf8");
  const content = JSON.parse(file);
  const page = content.pages[pageKey];

  return (
    <main>
      <section className="inner-hero">
        <p className="eyebrow">{page.eyebrow}</p>
        <h1>{page.title}</h1>
        <p>{page.intro}</p>
      </section>
      <section className="section content-story">
        <article>
          <p className="eyebrow">Our commitment</p>
          <h2>{page.highlight}</h2>
        </article>
        <article>
          <p>{page.body}</p>
          {pageKey !== "contact-us" && pageKey !== "gallery" && pageKey !== "resources" && (
            <Link href="/donate" className="text-link">Support this work <span>→</span></Link>
          )}
        </article>
      </section>
      {cards && cards.length > 0 && (
        <section className="section page-card-grid">
          {cards.map((card, index) => (
            <article key={card}><span>0{index + 1}</span><h2>{card}</h2><p>{page.body}</p></article>
          ))}
        </section>
      )}
      {pageKey === "contact-us" && (
        <section className="section contact-grid">
          <article><span>Call</span><strong>+91 00000 00000</strong></article>
          <article><span>Email</span><strong>contact@hemt.org</strong></article>
          <article><span>Visit</span><strong>HEMT Community Office</strong></article>
        </section>
      )}
      {pageKey === "gallery" && (
        <section className="section gallery-grid">
          {[1,2,3,4,5,6].map((item) => <article key={item}><span>HEMT</span><small>Community moment 0{item}</small></article>)}
        </section>
      )}
      {pageKey === "resources" && (
        <section className="section resources-grid">
          {["Annual report","Programme overview","Governance information","Partnership guide"].map((item) => <article key={item}><h2>{item}</h2><button type="button">View resource</button></article>)}
        </section>
      )}
    </main>
  );
}
