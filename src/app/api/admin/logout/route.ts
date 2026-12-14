import { NextResponse } from "next/server";

export async function POST() {
  const response = NextResponse.json({ authenticated: false });
  response.cookies.set("hemt_admin_session", "", { httpOnly: true, path: "/", maxAge: 0 });
  return response;
}
