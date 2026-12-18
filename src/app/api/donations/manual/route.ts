import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { encryptDonorPan, PanEncryptionConfigError } from "@/lib/donor-pan";

const schema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.email().trim().toLowerCase().optional().or(z.literal("")),
  phone: z.string().trim().max(30).optional(),
  pan: z.string().trim().optional(),
  amount: z.number().int().min(1).max(10_000_000),
  causeId: z.string().optional(),
  dedication: z.string().trim().max(500).optional(),
  paymentMode: z.enum(["UPI_QR", "BANK_TRANSFER"]),
});

export async function POST(request: NextRequest) {
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || "Check your donation details." }, { status: 400 });
  }

  let panFields;
  try {
    panFields = encryptDonorPan(parsed.data.pan);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to secure PAN details.";
    return NextResponse.json({ error: message }, { status: error instanceof PanEncryptionConfigError ? 503 : 400 });
  }

  try {
    if (parsed.data.causeId) {
      const cause = await prisma.cause.findFirst({
        where: { id: parsed.data.causeId, publishStatus: "PUBLISHED", deletedAt: null },
        select: { id: true },
      });
      if (!cause) return NextResponse.json({ error: "The selected cause is not available." }, { status: 400 });
    }

    const result = await prisma.$transaction(async (tx) => {
      let donorId: string | undefined;
      if (parsed.data.email) {
        let donor = await tx.donor.findFirst({ where: { email: parsed.data.email } });
        if (donor) {
          donor = await tx.donor.update({
            where: { id: donor.id },
            data: { name: parsed.data.name, phone: parsed.data.phone || null, anonymous: false },
          });
        } else {
          donor = await tx.donor.create({
            data: { name: parsed.data.name, email: parsed.data.email, phone: parsed.data.phone || null, anonymous: false },
          });
        }
        donorId = donor.id;
      }

      const donation = await tx.donation.create({
        data: {
          donorId,
          causeId: parsed.data.causeId || null,
          donorName: parsed.data.name,
          donorEmail: parsed.data.email || null,
          donorPhone: parsed.data.phone || null,
          anonymous: false,
          dedication: parsed.data.dedication || null,
          amountPaise: parsed.data.amount * 100,
          currency: "INR",
          status: "PENDING",
          paymentMode: parsed.data.paymentMode,
          ...(panFields ?? {}),
        },
        select: { id: true, amountPaise: true, paymentMode: true },
      });
      return donation;
    });

    return NextResponse.json({
      donationId: result.id,
      reference: `HEMT-${result.id.slice(-8).toUpperCase()}`,
      amount: result.amountPaise / 100,
      paymentMode: result.paymentMode,
      status: "PENDING",
    }, { status: 201 });
  } catch (error) {
    console.error("Manual donation creation failed", error instanceof Error ? error.name : "unknown");
    return NextResponse.json({ error: "Unable to save your donation details. Please try again." }, { status: 500 });
  }
}
