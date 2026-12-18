import { notFound } from "next/navigation";
import PageHero from "@/components/PageHero";
import { prisma } from "@/lib/prisma";
import { getCauseRaisedAmount } from "@/lib/site-data";
import Link from "next/link";

export default async function CauseDetail({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  let cause = null;
  try { cause = await prisma.cause.findFirst({ where: { slug, publishStatus: "PUBLISHED", deletedAt: null } }); } catch {}
  if (!cause) notFound();
  const target = Number(cause.targetAmount); 
  const raised = await getCauseRaisedAmount(cause.id, cause.raisedAmount);
  const progress = target > 0 ? Math.min(100, Math.round((raised / target) * 100)) : 0;
  return (
    <main>
      <PageHero
        eyebrow="Our Cause"
        title={cause.title}
        description={cause.description}
      />
      <section className="content-section">
        <div className="impact-band-inner">
          <article>
            <h2>{cause.location || "Community-led programme"}</h2>
            <p>{cause.content || cause.description}</p>
          </article>
          <aside className="content-card">
            <h3>Donation progress</h3>
            <p>{progress}% funded</p>
            <div className="progress-track">
              <span style={{ width: `${progress}%` }} />
            </div>
            <p>
              ₹{raised.toLocaleString("en-IN")} raised of ₹{target.toLocaleString("en-IN")}
            </p>
            <Link className="campaign-donate" href={`/donate?cause=${cause.id}`}>
              Support this cause
            </Link>
          </aside>
        </div>
      </section>
    </main>
  );
}
