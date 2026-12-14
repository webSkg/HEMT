import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/admin-auth";
const schema=z.object({title:z.string().min(2),slug:z.string().regex(/^[a-z0-9-]+$/),type:z.string().min(2),excerpt:z.string().optional(),content:z.string().optional(),documentUrl:z.string().optional(),publishStatus:z.enum(["DRAFT","PUBLISHED","ARCHIVED"])});
export async function GET(request:NextRequest){if(!await getAdminSession(request))return NextResponse.json({error:"Unauthorized"},{status:401});return NextResponse.json(await prisma.resource.findMany({where:{deletedAt:null},orderBy:{createdAt:"desc"}}))}
export async function POST(request:NextRequest){if(!await getAdminSession(request))return NextResponse.json({error:"Unauthorized"},{status:401});const parsed=schema.safeParse(await request.json().catch(()=>null));if(!parsed.success)return NextResponse.json({error:"Invalid resource details"},{status:400});try{return NextResponse.json(await prisma.resource.create({data:parsed.data}),{status:201})}catch{return NextResponse.json({error:"Unable to create resource."},{status:409})}}
