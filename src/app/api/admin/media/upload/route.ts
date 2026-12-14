import { NextRequest, NextResponse } from "next/server";
import { v2 as cloudinary } from "cloudinary";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/admin-auth";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

export async function POST(request: NextRequest) {
  if (!await getAdminSession(request)) return NextResponse.json({ error:"Unauthorized" }, { status:401 });
  const form = await request.formData();
  const file = form.get("file");
  if (!(file instanceof Blob)) return NextResponse.json({ error:"A file is required." }, { status:400 });
  if (file.size > 10 * 1024 * 1024) return NextResponse.json({ error:"Files must be smaller than 10 MB." }, { status:400 });

  const buffer = Buffer.from(await file.arrayBuffer());
  const dataUri = `data:${file.type};base64,${buffer.toString("base64")}`;

  try {
    const cloudinaryReady = Boolean(process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_CLOUD_NAME !== "replace" && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_KEY !== "replace" && process.env.CLOUDINARY_API_SECRET && process.env.CLOUDINARY_API_SECRET !== "replace");
    if (!cloudinaryReady) {
      const extension = file.type.includes("png") ? "png" : file.type.includes("webp") ? "webp" : file.type.includes("gif") ? "gif" : "jpg";
      const publicId = `hemt-${Date.now()}-${Math.random().toString(36).slice(2,8)}`;
      const filename = `${publicId}.${extension}`;
      const uploadDir = path.join(process.cwd(), "public", "uploads");
      await mkdir(uploadDir,{recursive:true});
      await writeFile(path.join(uploadDir,filename),Buffer.from(await file.arrayBuffer()));
      const localUrl = `/uploads/${filename}`;
      const media = await prisma.media.create({ data:{publicId, url:localUrl, secureUrl:localUrl, format:extension, resourceType:file.type.startsWith("video/")?"video":"image", bytes:file.size, altText:typeof form.get("altText") === "string" ? String(form.get("altText") ) : null} });
      return NextResponse.json({ media }, { status:201 });
    }
    const uploaded = await cloudinary.uploader.upload(dataUri, { folder:"hemt", resource_type:"auto" });
    const media = await prisma.media.create({ data:{ publicId:uploaded.public_id, url:uploaded.url, secureUrl:uploaded.secure_url, format:uploaded.format, resourceType:uploaded.resource_type, bytes:uploaded.bytes, altText:typeof form.get("altText") === "string" ? String(form.get("altText")) : null } });
    return NextResponse.json({ media }, { status:201 });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error:"Cloudinary upload failed. Check media configuration." }, { status:503 });
  }
}
