import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/admin-auth";

const schema = z.object({
  title: z.string().trim().min(2).max(150),
  slug: z.string().trim().regex(/^[a-z0-9-]+$/),
  description: z.string().trim().max(1000).optional(),
  publishStatus: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]),
  deletedItemIds: z.array(z.string()).optional().default([]),
  items: z.array(z.object({
    id: z.string().optional(),
    title: z.string().trim().max(150).optional(),
    url: z.string().trim().min(1),
    thumbnailUrl: z.string().trim().optional(),
    altText: z.string().trim().max(250).optional(),
    type: z.enum(["IMAGE", "VIDEO", "DOCUMENT"]).default("IMAGE"),
    causeId: z.string().optional().nullable(),
    sortOrder: z.coerce.number().int().min(0).default(0),
  })).optional().default([]),
});

export async function GET(request: NextRequest) {
  if (!await getAdminSession(request)) return NextResponse.json({ error:"Unauthorized" }, { status:401 });
  const [galleries, causes] = await Promise.all([
    prisma.gallery.findMany({ where:{deletedAt:null}, include:{items:{where:{deletedAt:null},orderBy:{sortOrder:"asc"}}}, orderBy:{createdAt:"desc"} }),
    prisma.cause.findMany({ where:{deletedAt:null,publishStatus:"PUBLISHED"}, select:{id:true,title:true}, orderBy:{title:"asc"} }),
  ]);
  return NextResponse.json({ galleries, causes });
}

export async function POST(request: NextRequest) {
  if (!await getAdminSession(request)) return NextResponse.json({ error:"Unauthorized" }, { status:401 });
  const parsed = schema.safeParse(await request.json().catch(()=>null));
  if (!parsed.success) return NextResponse.json({ error:"Invalid gallery details", fields:parsed.error.flatten() }, { status:400 });
  try {
    const { title, slug, description, publishStatus, items } = parsed.data;
    const gallery = await prisma.gallery.create({
      data: {
        title, slug, description: description || null, publishStatus,
        items: {
          create: items.map(({ title, url, thumbnailUrl, altText, type, causeId, sortOrder }) => ({
            title, url, thumbnailUrl, altText, type, sortOrder, causeId: causeId || null,
          })),
        },
      },
      include: { items: { orderBy: { sortOrder: "asc" } } },
    });
    return NextResponse.json(gallery, { status: 201 });
  } catch (error) {
    const code = error instanceof Error && "code" in error ? error.code : undefined;
    if (code === "P2002") {
      return NextResponse.json({ error: "That gallery slug is already in use. Choose a different slug." }, { status: 409 });
    }
    console.error("Gallery creation failed", code ?? (error instanceof Error ? error.name : "unknown"));
    return NextResponse.json({ error: "Unable to save gallery. Please try again." }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  if (!await getAdminSession(request)) return NextResponse.json({ error:"Unauthorized" }, { status:401 });
  const parsed = schema.safeParse(await request.json().catch(()=>null));
  if (!parsed.success) return NextResponse.json({ error:"Invalid gallery details" }, { status:400 });
  const id = new URL(request.url).searchParams.get("id");
  if (!id) return NextResponse.json({ error:"Gallery id is required" }, { status:400 });
  try {
    const { items, deletedItemIds, ...galleryData } = parsed.data;
    await prisma.gallery.update({ where:{id}, data:{...galleryData,description:galleryData.description||null} });
    if (deletedItemIds.length) {
      await prisma.galleryItem.updateMany({ where:{id:{in:deletedItemIds}}, data:{deletedAt:new Date()} });
    }
    if (items.length) {
      await prisma.$transaction(items.map(item=>item.id
        ? prisma.galleryItem.update({ where:{id:item.id}, data:{title:item.title||null,url:item.url,thumbnailUrl:item.thumbnailUrl||null,altText:item.altText||null,type:item.type,causeId:item.causeId||null,sortOrder:item.sortOrder,galleryId:id} })
        : prisma.galleryItem.create({ data:{title:item.title||null,url:item.url,thumbnailUrl:item.thumbnailUrl||null,altText:item.altText||null,type:item.type,causeId:item.causeId||null,sortOrder:item.sortOrder,galleryId:id} })
      ));
    }
    return NextResponse.json(await prisma.gallery.findUnique({ where:{id}, include:{items:{where:{deletedAt:null},orderBy:{sortOrder:"asc"}}} }));
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error:"Unable to update gallery." }, { status:409 });
  }
}

export async function DELETE(request: NextRequest) {
  if (!await getAdminSession(request)) return NextResponse.json({ error:"Unauthorized" }, { status:401 });
  const id = new URL(request.url).searchParams.get("id");
  if (!id) return NextResponse.json({ error:"Gallery id is required" }, { status:400 });
  await prisma.gallery.update({ where:{id}, data:{deletedAt:new Date()} });
  await prisma.galleryItem.updateMany({ where:{galleryId:id,deletedAt:null}, data:{deletedAt:new Date()} });
  return NextResponse.json({ deleted:true });
}
