import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(request: NextRequest) {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
  if (!secret) return NextResponse.json({ error:"Webhook secret is not configured" }, { status:503 });
  const raw = await request.text();
  const signature = request.headers.get("x-razorpay-signature") || "";
  const expected = crypto.createHmac("sha256", secret).update(raw).digest("hex");
  if (!crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(signature))) {
    return NextResponse.json({ error:"Invalid webhook signature" }, { status:400 });
  }
  const event = JSON.parse(raw);
  const eventId = event?.payload?.payment?.entity?.id;
  const orderId = event?.payload?.payment?.entity?.order_id;
  const amount = event?.payload?.payment?.entity?.amount;
  if (!eventId || !orderId) return NextResponse.json({ received:true });
  try {
    await prisma.$transaction(async (tx) => {
      const existing = await tx.payment.findUnique({ where:{provider_providerEventId:{provider:"razorpay",providerEventId:eventId}} });
      if (existing) return;
      const donation = await tx.donation.findUnique({ where:{razorpayOrderId:orderId} });
      if (!donation) return;
      await tx.payment.create({ data:{donationId:donation.id,provider:"razorpay",providerEventId:eventId,status:"PAID",amountPaise:amount || donation.amountPaise,currency:"INR",signatureValid:true,webhookVerified:true,rawPayload:event} });
      await tx.donation.update({ where:{id:donation.id}, data:{status:"PAID",razorpayPaymentId:eventId} });
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error:"Webhook processing failed" }, { status:500 });
  }
  return NextResponse.json({ received:true });
}
