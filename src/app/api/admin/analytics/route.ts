import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/admin-auth";
export async function GET(request:NextRequest){if(!await getAdminSession(request))return NextResponse.json({error:"Unauthorized"},{status:401});const[donations,paid,causes,events,messages]=await Promise.all([prisma.donation.count(),prisma.donation.count({where:{status:"PAID"}}),prisma.cause.count({where:{deletedAt:null}}),prisma.event.count({where:{deletedAt:null}}),prisma.contactMessage.count({where:{status:"NEW"}})]);const total=await prisma.donation.aggregate({_sum:{amountPaise:true},where:{status:"PAID"}});return NextResponse.json({donations,paid,causes,events,messages,totalPaise:total._sum.amountPaise||0})}
