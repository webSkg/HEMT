import { NextRequest, NextResponse } from "next/server";
import Razorpay from "razorpay";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { encryptDonorPan, PanEncryptionConfigError } from "@/lib/donor-pan";

const schema = z.object({
  name: z.string().trim().min(1).max(100).optional().default("HEMT Donor"),
  email: z.email().optional(),
  phone: z.string().trim().max(30).optional(),
  amount: z.number().int().min(1).max(10000000),
  causeId: z.string().optional(),
  anonymous: z.boolean().optional(),
  dedication: z.string().trim().max(500).optional(),
  pan: z.string().trim().optional(),
});

export async function POST(request: NextRequest) {
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid donation details", fields: parsed.error.flatten() }, { status: 400 });

  let panFields;
  try {
    panFields = encryptDonorPan(parsed.data.pan);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Invalid PAN details.";
    return NextResponse.json({ error: message }, { status: error instanceof PanEncryptionConfigError ? 503 : 400 });
  }

  const missingKeys = !process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET || process.env.RAZORPAY_KEY_ID.includes("replace") || process.env.RAZORPAY_KEY_SECRET.includes("replace");
  if (missingKeys) {
    return NextResponse.json({ demo:true, orderId:`demo_hemt_${Date.now()}`, amount:parsed.data.amount, currency:"INR", message:"Demo donation prepared. Configure Razorpay keys to accept live payments." });
  }

  try {
    if (parsed.data.causeId) {
      const cause = await prisma.cause.findFirst({ where:{id:parsed.data.causeId,publishStatus:"PUBLISHED",deletedAt:null} });
      if (!cause) return NextResponse.json({ error:"The selected cause is not available."},{status:400});
    }
    const razorpay = new Razorpay({ key_id:process.env.RAZORPAY_KEY_ID, key_secret:process.env.RAZORPAY_KEY_SECRET });
    const amountPaise = parsed.data.amount * 100;
    const order = await razorpay.orders.create({ amount:amountPaise, currency:"INR", receipt:`hemt_${Date.now()}` });

    await prisma.$transaction(async (tx) => {
      let donorId: string | undefined;
      if (parsed.data.email) {
        let donor = await tx.donor.findFirst({ where: { email: parsed.data.email } });
        if (donor) {
          donor = await tx.donor.update({ where:{id:donor.id}, data:{name:parsed.data.name,phone:parsed.data.phone,anonymous:parsed.data.anonymous||false} });
        } else {
          donor = await tx.donor.create({ data:{name:parsed.data.name,email:parsed.data.email,phone:parsed.data.phone,anonymous:parsed.data.anonymous||false} });
        }
        donorId = donor.id;
      }

      await tx.donation.create({
        data: {
          donorId,
          causeId: parsed.data.causeId,
          donorName: parsed.data.anonymous ? "Anonymous Donor" : parsed.data.name,
          donorEmail: parsed.data.anonymous ? null : parsed.data.email,
          donorPhone: parsed.data.anonymous ? null : parsed.data.phone,
          anonymous: parsed.data.anonymous || false,
          dedication: parsed.data.dedication,
          amountPaise,
          currency: "INR",
          status: "PENDING",
          razorpayOrderId: order.id,
          paymentMode: "RAZORPAY",
          ...(panFields ?? {}),
        },
      });
    });

    return NextResponse.json({ orderId:order.id, amount:amountPaise, currency:"INR", keyId:process.env.RAZORPAY_KEY_ID });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error:"Unable to create the donation order." }, { status:500 });
  }
}
