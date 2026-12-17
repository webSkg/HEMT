import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";
import { successStorySchema } from "@/lib/success-story-schema";

type RouteContext = { params: Promise<{ id: string }> };

export async function PUT(request: NextRequest, { params }: RouteContext) {
  if (!await getAdminSession(request)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  const parsed = successStorySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message || "Check the story details." }, { status: 400 });
  try {
    return NextResponse.json(await prisma.successStory.update({ where: { id }, data: parsed.data }));
  } catch {
    return NextResponse.json({ error: "Unable to update success story." }, { status: 404 });
  }
}

export async function DELETE(request: NextRequest, { params }: RouteContext) {
  if (!await getAdminSession(request)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  try {
    await prisma.successStory.update({ where: { id }, data: { deletedAt: new Date() } });
    return NextResponse.json({ deleted: true });
  } catch {
    return NextResponse.json({ error: "Success story not found." }, { status: 404 });
  }
}
