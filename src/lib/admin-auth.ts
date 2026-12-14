import { NextRequest } from "next/server";
import { jwtVerify, SignJWT } from "jose";

const secretValue = process.env.ADMIN_JWT_SECRET;
const secret = new TextEncoder().encode(secretValue || "development-only-admin-secret-change-me");

export async function createAdminToken(adminId: string, role: string) {
  return new SignJWT({ role, adminId })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(adminId)
    .setIssuedAt()
    .setExpirationTime("8h")
    .sign(secret);
}

export async function getAdminSession(request: NextRequest) {
  const token = request.cookies.get("hemt_admin_session")?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret);
    return typeof payload.role === "string" && typeof payload.adminId === "string" ? payload : null;
  } catch {
    return null;
  }
}
