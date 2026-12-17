import { readFile } from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: RouteContext) {
  const { id } = await params;
  const story = await prisma.successStory.findFirst({
    where: {
      id,
      publishStatus: "PUBLISHED",
      deletedAt: null,
      consentConfirmed: true,
    },
    select: { detailPdfUrl: true, name: true },
  });

  if (!story?.detailPdfUrl) return NextResponse.json({ error: "Details PDF not found." }, { status: 404 });

  let pdf: Buffer;
  try {
    if (story.detailPdfUrl.startsWith("/uploads/")) {
      const filename = story.detailPdfUrl.slice("/uploads/".length);
      if (!/^[a-zA-Z0-9._-]+\.pdf$/i.test(filename)) {
        return NextResponse.json({ error: "Invalid document path." }, { status: 400 });
      }
      pdf = await readFile(path.join(process.cwd(), "public", "uploads", filename));
    } else {
      const documentUrl = new URL(story.detailPdfUrl);
      if (documentUrl.protocol !== "https:" || documentUrl.hostname !== "res.cloudinary.com") {
        return NextResponse.json({ error: "Unsupported document location." }, { status: 400 });
      }
      const response = await fetch(documentUrl, { redirect: "error", signal: AbortSignal.timeout(15000) });
      if (!response.ok) return NextResponse.json({ error: "Unable to retrieve details PDF." }, { status: 502 });
      const contentLength = Number(response.headers.get("content-length") || 0);
      if (contentLength > 10 * 1024 * 1024) return NextResponse.json({ error: "The details PDF exceeds the allowed size." }, { status: 413 });
      pdf = Buffer.from(await response.arrayBuffer());
    }
  } catch {
    return NextResponse.json({ error: "Unable to retrieve details PDF." }, { status: 404 });
  }

  if (pdf.length > 10 * 1024 * 1024) return NextResponse.json({ error: "The details PDF exceeds the allowed size." }, { status: 413 });
  if (pdf.subarray(0, 5).toString() !== "%PDF-") return NextResponse.json({ error: "The attached file is not a valid PDF." }, { status: 415 });

  const safeName = story.name.replace(/[^a-zA-Z0-9_-]+/g, "-").replace(/^-|-$/g, "") || "story";
  return new NextResponse(new Uint8Array(pdf), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename="${safeName}-details.pdf"`,
      "Content-Length": String(pdf.length),
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "public, max-age=300",
    },
  });
}
