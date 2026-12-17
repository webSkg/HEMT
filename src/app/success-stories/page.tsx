import PageHero from "@/components/PageHero";
import { prisma } from "@/lib/prisma";

export default async function SuccessStoriesPage() {
  let stories: Array<{ id: string; name: string; illness: string; treatmentStatus: string; summary: string; imageUrl: string | null; detailPdfUrl: string | null }> = [];
  try {
    stories = await prisma.successStory.findMany({
      where: {
        publishStatus: "PUBLISHED",
        deletedAt: null,
        consentConfirmed: true,
      },
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        name: true,
        illness: true,
        treatmentStatus: true,
        summary: true,
        imageUrl: true,
        detailPdfUrl: true,
      },
    });
  } catch {
    stories = [];
  }

  return (
    <main>
      <PageHero eyebrow="Success Stories" title="Stories of care, courage, and progress." description="With permission, we share community stories that show the impact of accessible health support." />
      <section className="gallery-public-section">
        {stories.length ? (
          <div className="gallery-public-grid">
            {stories.map((story) => (
              <article className="gallery-public-card" key={story.id}>
                {story.imageUrl ? (
                  <a className="success-story-photo" href={story.imageUrl} target="_blank" rel="noreferrer" aria-label={`View photo for ${story.name}`}>
                    <img src={story.imageUrl} alt={`Photo for ${story.name}`} />
                    <span>View photo</span>
                  </a>
                ) : (
                  <div className="success-story-photo-placeholder" aria-hidden="true">HEMT</div>
                )}
                <div className="gallery-public-copy success-story-copy">
                  <p>{story.treatmentStatus === "TREATMENT_ONGOING" ? "Treatment going on" : story.treatmentStatus === "TREATED" ? "Treated" : "Treatment update"}</p>
                  <h3>{story.name}</h3>
                  <strong>{story.illness}</strong>
                  {story.summary && <span>{story.summary}</span>}
                  {story.detailPdfUrl && <a className="success-story-details" href={`/success-stories/${story.id}/details`} aria-label={`View details for ${story.name}`}>View details <span aria-hidden="true">↗</span></a>}
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="gallery-empty"><h2>Stories coming soon</h2><p>Approved stories will be published here.</p></div>
        )}
      </section>
    </main>
  );
}
