import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";
import { successStorySchema } from "@/lib/success-story-schema";

export async function GET(request: NextRequest) {
  if (!await getAdminSession(request)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  return NextResponse.json(await prisma.successStory.findMany({ where: { deletedAt: null }, orderBy: { createdAt: "desc" } }));
}

export async function POST(request: NextRequest) {
  if (!await getAdminSession(request)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const parsed = successStorySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message || "Check the story details." }, { status: 400 });
  return NextResponse.json(await prisma.successStory.create({ data: parsed.data }), { status: 201 });
}
