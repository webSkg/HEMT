import PageHero from "@/components/PageHero";
import { prisma } from "@/lib/prisma";

export default async function OurSupportersPage() {
  const supporters = await prisma.partner.findMany({
    where: { active: true, deletedAt: null },
    orderBy: { sortOrder: "asc" },
  });

  return (
    <main>
      <PageHero eyebrow="Our Supporters" title="Progress made possible together." description="We are grateful to the organisations and individuals who stand alongside communities and support HEMT’s work." />
      <section className="content-section">
        {supporters.length ? (
          <div className="supporter-grid">
            {supporters.map((supporter) => (
              <article className="supporter-card" key={supporter.id}>
                {supporter.logoUrl && <img src={supporter.logoUrl} alt={`${supporter.name} logo`} />}
                <h2>{supporter.name}</h2>
                {supporter.websiteUrl && <a href={supporter.websiteUrl} target="_blank" rel="noreferrer">Visit website ↗</a>}
              </article>
            ))}
          </div>
        ) : (
          <div className="gallery-empty"><h2>Our supporters</h2><p>Supporter acknowledgements will be shared here.</p></div>
        )}
      </section>
    </main>
  );
}
