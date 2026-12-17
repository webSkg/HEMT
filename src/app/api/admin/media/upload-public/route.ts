import { NextRequest, NextResponse } from "next/server";
import { v2 as cloudinary } from "cloudinary";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { getAdminSession } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";

const ALLOWED_TYPES: Record<string, { extension: string; signature: (buffer: Buffer) => boolean }> = {
  "application/pdf": { extension: "pdf", signature: (buffer) => buffer.subarray(0, 5).toString() === "%PDF-" },
  "image/jpeg": { extension: "jpg", signature: (buffer) => buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff },
  "image/png": { extension: "png", signature: (buffer) => buffer.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])) },
  "image/webp": { extension: "webp", signature: (buffer) => buffer.subarray(0, 4).toString() === "RIFF" && buffer.subarray(8, 12).toString() === "WEBP" },
};

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

export async function POST(request: NextRequest) {
  if (!await getAdminSession(request)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const form = await request.formData();
  const file = form.get("file");
  if (!(file instanceof Blob)) return NextResponse.json({ error: "Choose an image or PDF file." }, { status: 400 });
  if (file.size === 0 || file.size > 10 * 1024 * 1024) return NextResponse.json({ error: "Files must be smaller than 10 MB." }, { status: 400 });

  const typeInfo = ALLOWED_TYPES[file.type];
  if (!typeInfo) return NextResponse.json({ error: "Only PDF, JPEG, PNG, and WebP files are allowed." }, { status: 400 });

  const buffer = Buffer.from(await file.arrayBuffer());
  if (!typeInfo.signature(buffer)) return NextResponse.json({ error: "The file contents do not match the selected file type." }, { status: 400 });

  const publicId = `hemt-public-${Date.now()}-${randomUUID().slice(0, 8)}`;
  const dataUri = `data:${file.type};base64,${buffer.toString("base64")}`;

  try {
    const cloudinaryReady = Boolean(process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_CLOUD_NAME !== "replace" && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_KEY !== "replace" && process.env.CLOUDINARY_API_SECRET && process.env.CLOUDINARY_API_SECRET !== "replace");
    let url: string;
    let secureUrl: string;
    let storedPublicId = publicId;

    if (cloudinaryReady) {
      const uploaded = await cloudinary.uploader.upload(dataUri, {
        folder: "hemt/public-documents",
        public_id: publicId,
        resource_type: file.type === "application/pdf" ? "raw" : "image",
      });
      url = uploaded.url;
      secureUrl = uploaded.secure_url;
      storedPublicId = uploaded.public_id;
    } else {
      const filename = `${publicId}.${typeInfo.extension}`;
      const uploadDir = path.join(process.cwd(), "public", "uploads");
      await mkdir(uploadDir, { recursive: true });
      await writeFile(path.join(uploadDir, filename), buffer);
      url = `/uploads/${filename}`;
      secureUrl = url;
    }

    const media = await prisma.media.create({
      data: {
        publicId: storedPublicId,
        url,
        secureUrl,
        format: typeInfo.extension,
        resourceType: file.type === "application/pdf" ? "raw" : "image",
        bytes: file.size,
        altText: typeof form.get("altText") === "string" ? String(form.get("altText")) : null,
      },
    });
    return NextResponse.json({ media }, { status: 201 });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Upload failed. Check media storage configuration." }, { status: 503 });
  }
}
