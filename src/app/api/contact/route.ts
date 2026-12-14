import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import nodemailer from "nodemailer";

const schema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.email(),
  phone: z.string().trim().max(30).optional(),
  subject: z.string().trim().max(150).optional(),
  message: z.string().trim().min(10).max(3000),
});

export async function POST(request: NextRequest) {
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error:"Please review the form details.", fields: parsed.error.flatten() }, { status:400 });
  try {
    await prisma.contactMessage.create({ data: parsed.data });

    const smtpReady = Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASSWORD && !process.env.SMTP_HOST.includes("example.org") && !process.env.SMTP_PASSWORD.includes("replace"));
    if (smtpReady) {
      try {
        const transporter = nodemailer.createTransport({
          host: process.env.SMTP_HOST,
          port: Number(process.env.SMTP_PORT || 587),
          secure: Number(process.env.SMTP_PORT || 587) === 465,
          auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASSWORD },
        });
        await transporter.sendMail({
          from: process.env.EMAIL_FROM || "HEMT <healthandeducationalioma@gmail.com>",
          to: "healthandeducationalioma@gmail.com",
          replyTo: parsed.data.email,
          subject: `HEMT website enquiry: ${parsed.data.subject || "General enquiry"}`,
          text: `Name: ${parsed.data.name}\nEmail: ${parsed.data.email}\nPhone: ${parsed.data.phone || "Not provided"}\nSubject: ${parsed.data.subject || "General enquiry"}\n\nMessage:\n${parsed.data.message}`,
          html: `<h2>New HEMT website enquiry</h2><p><strong>Name:</strong> ${parsed.data.name}</p><p><strong>Email:</strong> ${parsed.data.email}</p><p><strong>Phone:</strong> ${parsed.data.phone || "Not provided"}</p><p><strong>Subject:</strong> ${parsed.data.subject || "General enquiry"}</p><p><strong>Message:</strong><br/>${parsed.data.message.replace(/\n/g,"<br/>")}</p>`,
        });
      } catch (mailError) {
        console.error("HEMT contact email delivery failed", mailError);
      }
    }

    return NextResponse.json({ success:true, message:"Thank you. Your message has been received." });
  } catch {
    return NextResponse.json({ error:"The message service is temporarily unavailable." }, { status:503 });
  }
}
