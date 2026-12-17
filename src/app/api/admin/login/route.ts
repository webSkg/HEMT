import bcrypt from "bcryptjs";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { createAdminToken } from "@/lib/admin-auth";

const loginSchema = z.object({
  email: z.email().transform((email) => email.trim().toLowerCase()),
  password: z.string().min(8),
});

export async function POST(request: NextRequest) {
  const parsed = loginSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid login details" }, { status: 400 });

  try {
    const admin = await prisma.adminUser.findUnique({
      where: { email: parsed.data.email },
    });

    if (!admin?.active || !(await bcrypt.compare(parsed.data.password, admin.passwordHash))) {
      return NextResponse.json({ error: "Invalid administrator credentials" }, { status: 401 });
    }

    const token = await createAdminToken(admin.id, admin.role);
    const response = NextResponse.json({ authenticated: true, role: admin.role });
    response.cookies.set("hemt_admin_session", token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 8,
    });
    return response;
  } catch (error) {
    const details = error instanceof Error ? error.message : String(error);
    console.error("Admin login failed:", details.replace(/(postgres(?:ql)?:\/\/)[^\s"']+/gi, "$1[redacted]"));
    return NextResponse.json({ error: "Admin login is temporarily unavailable" }, { status: 503 });
  }
}
