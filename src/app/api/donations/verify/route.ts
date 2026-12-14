import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const schema = z.object({
  razorpay_order_id: z.string(),
  razorpay_payment_id: z.string(),
  razorpay_signature: z.string(),
});

export async function POST(request: NextRequest) {
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid verification payload" }, { status: 400 });

  const secret = process.env.RAZORPAY_KEY_SECRET;
  if (!secret) return NextResponse.json({ error: "Razorpay is not configured" }, { status: 503 });

  const expected = crypto
    .createHmac("sha256", secret)
    .update(`${parsed.data.razorpay_order_id}|${parsed.data.razorpay_payment_id}`)
    .digest("hex");
  const valid =
    expected.length === parsed.data.razorpay_signature.length &&
    crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(parsed.data.razorpay_signature));
  if (!valid) return NextResponse.json({ error: "Payment signature verification failed" }, { status: 400 });

  try {
    await prisma.$transaction(async (tx) => {
      const donation = await tx.donation.findUnique({ where: { razorpayOrderId: parsed.data.razorpay_order_id } });
      if (!donation) throw new Error("Donation order not found");
      await tx.donation.update({
        where: { id: donation.id },
        data: {
          status: "PAID",
          razorpayPaymentId: parsed.data.razorpay_payment_id,
          razorpaySignature: parsed.data.razorpay_signature,
        },
      });
      await tx.payment.upsert({
        where: { provider_providerEventId: { provider: "razorpay", providerEventId: parsed.data.razorpay_payment_id } },
        update: { status: "PAID", signatureValid: true },
        create: {
          donationId: donation.id,
          provider: "razorpay",
          providerEventId: parsed.data.razorpay_payment_id,
          status: "PAID",
          amountPaise: donation.amountPaise,
          currency: donation.currency,
          signatureValid: true,
          webhookVerified: false,
        },
      });
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Unable to verify the donation" }, { status: 500 });
  }

  return NextResponse.json({ verified: true });
}
