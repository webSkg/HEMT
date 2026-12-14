import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/admin-auth";

const schema=z.object({title:z.string().min(2),slug:z.string().regex(/^[a-z0-9-]+$/),description:z.string().min(10),content:z.string().optional(),targetAmount:z.coerce.number().min(0),featuredImage:z.string().nullable().optional(),status:z.enum(["ACTIVE","COMPLETED","PAUSED"]),publishStatus:z.enum(["DRAFT","PUBLISHED","ARCHIVED"])});
export async function GET(request:NextRequest){if(!await getAdminSession(request))return NextResponse.json({error:"Unauthorized"},{status:401});return NextResponse.json(await prisma.cause.findMany({where:{deletedAt:null},orderBy:{createdAt:"desc"}}))}
export async function POST(request:NextRequest){if(!await getAdminSession(request))return NextResponse.json({error:"Unauthorized"},{status:401});const parsed=schema.safeParse(await request.json().catch(()=>null));if(!parsed.success)return NextResponse.json({error:"Invalid cause details",fields:parsed.error.flatten()},{status:400});try{const cause=await prisma.cause.create({data:{...parsed.data,targetAmount:parsed.data.targetAmount}});return NextResponse.json(cause,{status:201})}catch{return NextResponse.json({error:"Unable to create cause. The slug may already exist."},{status:409})}}
