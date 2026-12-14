import Link from "next/link";
import PageHero from "@/components/PageHero";
import { getPublishedResources } from "@/lib/site-data";

export const instant = false;

export default async function ResourcesPage() {
  const resources = await getPublishedResources();
  return (
    <main>
      <PageHero
        eyebrow="Resources"
        title="Reports, news, and useful information."
        description="Transparent updates and resources for partners, supporters, and communities."
      />
      <section className="content-section">
        <div className="card-grid">
          {resources.length ? (
            resources.map((resource) => (
              <article className="content-card" key={resource.id}>
                <p className="eyebrow">{resource.type}</p>
                <h2>{resource.title}</h2>
                <p>{resource.excerpt}</p>
                <Link href={`/resources/${resource.slug}`}>
                  Read resource →
                </Link>
              </article>
            ))
          ) : (
            <p>No resources are published yet.</p>
          )}
        </div>
      </section>
    </main>
  );
}
