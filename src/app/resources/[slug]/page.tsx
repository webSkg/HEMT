import { notFound } from "next/navigation";
import PageHero from "@/components/PageHero";
import { prisma } from "@/lib/prisma";

export const instant = false;
export default async function ResourceDetail({params}:{params:Promise<{slug:string}>}) { const {slug}=await params; let resource=null; try{resource=await prisma.resource.findFirst({where:{slug,publishStatus:"PUBLISHED",deletedAt:null}})}catch{} if(!resource)notFound(); return <main><PageHero eyebrow={resource.type} title={resource.title} description={resource.excerpt || "HEMT resource"}/><section className="content-section"><article className="content-card"><p>{resource.content}</p>{resource.documentUrl && <a className="button-main" href={resource.documentUrl} target="_blank">View document</a>}</article></section></main>; }
