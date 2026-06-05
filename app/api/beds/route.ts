import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const beds = await prisma.gardenBed.findMany({ orderBy: { createdAt: "asc" } });
  return NextResponse.json(beds);
}

export async function POST(req: NextRequest) {
  const data = await req.json();
  const bed = await prisma.gardenBed.create({ data });
  return NextResponse.json(bed);
}
