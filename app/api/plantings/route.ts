import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const logs = await prisma.plantingLog.findMany({
    include: { seed: true },
    orderBy: { plantedDate: "desc" },
  });
  return NextResponse.json(logs);
}

export async function POST(req: NextRequest) {
  const data = await req.json();
  const log = await prisma.plantingLog.create({
    data,
    include: { seed: true },
  });
  return NextResponse.json(log);
}
