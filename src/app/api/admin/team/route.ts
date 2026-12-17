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

export async function GET(request: NextRequest) {
  if (!await getAdminSession(request)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  return NextResponse.json(await prisma.teamMember.findMany({ where: { deletedAt: null }, orderBy: [{ group: "asc" }, { sortOrder: "asc" }, { name: "asc" }] }));
}

export async function POST(request: NextRequest) {
  if (!await getAdminSession(request)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const parsed = teamMemberSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Enter a name and role, and check the other fields." }, { status: 400 });
  return NextResponse.json(await prisma.teamMember.create({ data: parsed.data }), { status: 201 });
}
