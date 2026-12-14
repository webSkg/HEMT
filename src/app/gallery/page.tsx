import { connection } from "next/server";
import PageHero from "@/components/PageHero";
import { prisma } from "@/lib/prisma";


type PublicGallery = {
  id: string;
  title: string;
  description: string | null;
  items: Array<{
    id: string;
    title: string | null;
    url: string;
    thumbnailUrl: string | null;
    altText: string | null;
    type: string;
    cause: { title: string } | null;
  }>;
};

export default async function GalleryPage() {
  await connection();
  let loadFailed = false;
  let galleries: PublicGallery[] = [];
  try {
    galleries = await prisma.gallery.findMany({
      where: { publishStatus: "PUBLISHED", deletedAt: null },
      include: {
        items: {
          where: { deletedAt: null },
          include: { cause: { select: { title: true } } },
          orderBy: { sortOrder: "asc" },
        },
      },
      orderBy: { createdAt: "desc" },
    });
  } catch (error) {
    loadFailed = true;
    console.error("Public gallery query failed", error instanceof Error && "code" in error ? error.code : "unknown");
  }

  const items = galleries.flatMap((gallery) =>
    gallery.items.map((item) => ({
      ...item,
      galleryTitle: gallery.title,
      galleryDescription: gallery.description,
    }))
  );

  return (
    <main>
      <PageHero
        eyebrow="Gallery"
        title="Community moments and shared progress."
        description="Explore photographs and media from HEMT programmes, events, and community partnerships."
      />
      {items.length === 0 && (
        <section className="gallery-public-section">
          <p>{loadFailed ? "The gallery could not be loaded. Please refresh the page." : "No photos or videos have been published yet."}</p>
        </section>
      )}
      {items.length > 0 && (
        <section className="gallery-public-section">
          <div className="gallery-public-grid">
            {items.map((item) => (
              <article className="gallery-public-card" key={item.id}>
                {item.url && (
                  <div className="gallery-public-image">
                    {item.type === "VIDEO" ? (
                      <video src={item.url} controls />
                    ) : (
                      <img
                        src={item.thumbnailUrl || item.url}
                        alt={item.altText || item.title || "HEMT gallery"}
                      />
                    )}
                  </div>
                )}
                <div className="gallery-public-copy">
                  <p>{item.cause?.title || item.galleryTitle}</p>
                  <h3>{item.title || "HEMT activity"}</h3>
                  {item.galleryDescription && (
                    <span>{item.galleryDescription}</span>
                  )}
                </div>
              </article>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
