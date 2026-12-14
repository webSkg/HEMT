import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/admin-auth";

export async function GET(request: NextRequest) {
  if (!await getAdminSession(request)) return NextResponse.json({ error:"Unauthorized" }, { status:401 });
  const [pages, programs, home] = await Promise.all([
    prisma.page.findMany({ where:{deletedAt:null }, orderBy:{title:"asc" } }),
    prisma.program.findMany({ where:{deletedAt:null }, orderBy:{title:"asc" } }),
    prisma.page.findUnique({ where:{slug:"home" } }),
  ]);
  const pageMap = Object.fromEntries(pages.map((page) => [page.slug, { eyebrow:page.title, title:page.title, intro:page.excerpt || "", body:page.content, highlight:"" }]));
  return NextResponse.json({
    home:{
      eyebrow:"Community-led change",
      headline: home?.title || "Creating dignity through lasting change.",
      intro: home?.excerpt || home?.content || "",
      workTitle:"Support practical, community-led programmes.",
      impactTitle:"Progress measured in stronger communities.",
      donateTitle:"Be part of the change.",
    },
    programs:programs.map((program)=>({title:program.title,text:program.description,detail:program.objectives || ""})),
    pages:pageMap,
  });
}

export async function PUT(request: NextRequest) {
  if (!await getAdminSession(request)) return NextResponse.json({ error:"Unauthorized" }, { status:401 });
  const body = await request.json().catch(() => null);
  if (!body?.home || !Array.isArray(body?.programs) || !body?.pages) return NextResponse.json({ error:"Invalid content" }, { status:400 });

  await prisma.page.upsert({
    where:{slug:"home"},
    update:{title:body.home.headline || "Home",excerpt:body.home.intro || "",content:body.home.intro || "",status:"PUBLISHED"},
    create:{title:body.home.headline || "Home",slug:"home",excerpt:body.home.intro || "",content:body.home.intro || "",status:"PUBLISHED"},
  });

  for (const [slug, page] of Object.entries(body.pages as Record<string,Record<string,string>>)) {
    await prisma.page.upsert({
      where:{slug},
      update:{title:page.title || slug,excerpt:page.intro || "",content:page.body || "",status:"PUBLISHED"},
      create:{title:page.title || slug,slug,excerpt:page.intro || "",content:page.body || "",status:"PUBLISHED"},
    });
  }

  for (const program of body.programs as Array<{title:string;text:string;detail:string}>) {
    const slug=program.title.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"") || "programme";
    await prisma.program.upsert({
      where:{slug},
      update:{title:program.title,description:program.text,objectives:program.detail || ""},
      create:{title:program.title,slug,description:program.text,objectives:program.detail || "",publishStatus:"PUBLISHED"},
    });
  }

  return NextResponse.json({ saved:true });
}
