import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/admin-auth";

export async function GET(request: NextRequest) {
  if (!await getAdminSession(request)) return NextResponse.json({ error:"Unauthorized" }, { status:401 });
  const donations = await prisma.donation.findMany({
    where:{deletedAt:null},
    include:{cause:true},
    orderBy:{createdAt:"desc"},
  });
  return NextResponse.json(donations.map((donation) => ({
    id:donation.id,
    name:donation.donorName,
    email:donation.donorEmail,
    amount:donation.amountPaise / 100,
    program:donation.cause?.title || "General",
    status:donation.status,
    paymentMode:donation.paymentMode,
    reference:`HEMT-${donation.id.slice(-8).toUpperCase()}`,
    paymentReference:donation.paymentReference,
    panLast4:donation.donorPanLast4,
    date:donation.createdAt.toISOString().slice(0,10),
  })));
}
