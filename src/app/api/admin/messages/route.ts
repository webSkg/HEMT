import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/admin-auth";
export async function GET(request:NextRequest){if(!await getAdminSession(request))return NextResponse.json({error:"Unauthorized"},{status:401});return NextResponse.json(await prisma.contactMessage.findMany({orderBy:{createdAt:"desc"}}))}
