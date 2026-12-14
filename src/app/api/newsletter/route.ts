import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

export async function POST(request: NextRequest) {
  const parsed = z.object({ email:z.email() }).safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error:"Enter a valid email address." }, { status:400 });
  try {
    await prisma.newsletterSubscriber.upsert({ where:{email:parsed.data.email}, update:{active:true}, create:{email:parsed.data.email} });
    return NextResponse.json({ success:true, message:"You have been subscribed." });
  } catch {
    return NextResponse.json({ error:"Subscription service is temporarily unavailable." }, { status:503 });
  }
}
