import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/admin-auth";
const schema=z.object({title:z.string().min(2),slug:z.string().regex(/^[a-z0-9-]+$/),description:z.string().min(10),content:z.string().optional(),startAt:z.coerce.date(),location:z.string().optional(),registrationUrl:z.string().optional(),status:z.enum(["UPCOMING","ONGOING","COMPLETED","CANCELLED"]),publishStatus:z.enum(["DRAFT","PUBLISHED","ARCHIVED"])});
export async function GET(request:NextRequest){if(!await getAdminSession(request))return NextResponse.json({error:"Unauthorized"},{status:401});return NextResponse.json(await prisma.event.findMany({where:{deletedAt:null},orderBy:{startAt:"asc"}}))}
export async function POST(request:NextRequest){if(!await getAdminSession(request))return NextResponse.json({error:"Unauthorized"},{status:401});const parsed=schema.safeParse(await request.json().catch(()=>null));if(!parsed.success)return NextResponse.json({error:"Invalid event details"},{status:400});try{return NextResponse.json(await prisma.event.create({data:parsed.data}),{status:201})}catch{return NextResponse.json({error:"Unable to create event."},{status:409})}}
