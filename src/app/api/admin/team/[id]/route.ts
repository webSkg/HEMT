import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getAdminSession } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";

const teamMemberSchema = z.object({
  name: z.string().trim().min(2).max(120),
  role: z.string().trim().min(2).max(120),
  description: z.string().trim().max(1000).default(""),
  imageUrl: z.string().trim().max(2000).nullable().optional(),
  group: z.enum(["TEAM", "BOARD"]),
  sortOrder: z.coerce.number().int().min(0).default(0),
  publishStatus: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]),
});

type RouteContext = { params: Promise<{ id: string }> };

export async function PUT(request: NextRequest, { params }: RouteContext) {
  if (!await getAdminSession(request)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  const parsed = teamMemberSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Enter a name and role, and check the other fields." }, { status: 400 });
  try {
    return NextResponse.json(await prisma.teamMember.update({ where: { id }, data: parsed.data }));
  } catch {
    return NextResponse.json({ error: "Unable to update team profile." }, { status: 404 });
  }
}

export async function DELETE(request: NextRequest, { params }: RouteContext) {
  if (!await getAdminSession(request)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  try {
    await prisma.teamMember.update({ where: { id }, data: { deletedAt: new Date() } });
    return NextResponse.json({ deleted: true });
  } catch {
    return NextResponse.json({ error: "Team profile not found." }, { status: 404 });
  }
}
