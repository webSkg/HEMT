import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const schema = z.object({
  donationId: z.string().cuid(),
  paymentReference: z.string().trim().min(6).max(80).regex(/^[A-Za-z0-9 /_-]+$/),
});

export async function POST(request: NextRequest) {
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Enter a valid 6–80 character transaction reference." }, { status: 400 });

  const result = await prisma.donation.updateMany({
    where: {
      id: parsed.data.donationId,
      paymentMode: { in: ["UPI_QR", "BANK_TRANSFER"] },
      status: "PENDING",
      deletedAt: null,
    },
    data: { paymentReference: parsed.data.paymentReference },
  });

  if (result.count !== 1) return NextResponse.json({ error: "Donation not found or no longer accepts a payment reference." }, { status: 404 });
  return NextResponse.json({ saved: true, status: "PENDING" });
}
