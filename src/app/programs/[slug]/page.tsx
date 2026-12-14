import { notFound } from "next/navigation";
import PageHero from "@/components/PageHero";
import { prisma } from "@/lib/prisma";

export const instant = false;
export default async function ProgramDetail({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  let program = null;
  try { program = await prisma.program.findFirst({ where: { slug, publishStatus: "PUBLISHED", deletedAt: null } }); } catch {}
  if (!program) notFound();
  return <main><PageHero eyebrow="Our Programme" title={program.title} description={program.description}/><section className="content-section"><div className="card-grid"><article className="content-card"><h2>Objectives</h2><p>{program.objectives || "Programme objectives will be published by the administrator."}</p></article><article className="content-card"><h2>Activities</h2><p>{program.activities || "Programme activities will be published by the administrator."}</p></article><article className="content-card"><h2>Outcomes</h2><p>{program.outcomes || "Programme outcomes will be published by the administrator."}</p></article></div></section></main>;
}
