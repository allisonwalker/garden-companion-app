import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const profile = await prisma.gardenProfile.findFirst();
  return NextResponse.json(profile);
}

export async function POST(req: NextRequest) {
  const data = await req.json();
  const existing = await prisma.gardenProfile.findFirst();

  let profile;
  if (existing) {
    profile = await prisma.gardenProfile.update({
      where: { id: existing.id },
      data,
    });
    // Invalidate all AI cache when profile changes
    await prisma.aICache.deleteMany({});
  } else {
    profile = await prisma.gardenProfile.create({ data });
  }
  return NextResponse.json(profile);
}
