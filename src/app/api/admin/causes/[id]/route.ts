import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/admin-auth";

const schema=z.object({title:z.string().min(2),slug:z.string().regex(/^[a-z0-9-]+$/),description:z.string().min(10),content:z.string().optional(),targetAmount:z.coerce.number().min(0),featuredImage:z.string().nullable().optional(),status:z.enum(["ACTIVE","COMPLETED","PAUSED"]),publishStatus:z.enum(["DRAFT","PUBLISHED","ARCHIVED"])});

export async function PUT(request:NextRequest,{params}:{params:Promise<{id:string}>}){if(!await getAdminSession(request))return NextResponse.json({error:"Unauthorized"},{status:401});const {id}=await params;const parsed=schema.safeParse(await request.json().catch(()=>null));if(!parsed.success)return NextResponse.json({error:"Invalid cause details"},{status:400});try{return NextResponse.json(await prisma.cause.update({where:{id},data:{...parsed.data,targetAmount:parsed.data.targetAmount}}));}catch{return NextResponse.json({error:"Unable to update cause."},{status:409});}}
export async function DELETE(request:NextRequest,{params}:{params:Promise<{id:string}>}){if(!await getAdminSession(request))return NextResponse.json({error:"Unauthorized"},{status:401});const {id}=await params;await prisma.cause.update({where:{id},data:{deletedAt:new Date()}});return NextResponse.json({deleted:true});}