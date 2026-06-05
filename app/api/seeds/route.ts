import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const seeds = await prisma.seed.findMany({ orderBy: { plantName: "asc" } });
  return NextResponse.json(seeds);
}

export async function POST(req: NextRequest) {
  const data = await req.json();
  if (Array.isArray(data)) {
    const seeds = await prisma.seed.createMany({ data });
    return NextResponse.json(seeds);
  }
  const seed = await prisma.seed.create({ data });
  return NextResponse.json(seed);
}
