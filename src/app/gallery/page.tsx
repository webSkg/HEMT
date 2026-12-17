import PageHero from "@/components/PageHero";
import PublicGalleryGrid from "@/components/PublicGalleryGrid";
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
  } catch {}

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
      {items.length > 0 && (
        <section className="gallery-public-section">
          <PublicGalleryGrid items={items} />
        </section>
      )}
    </main>
  );
}
