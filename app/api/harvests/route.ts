import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const logs = await prisma.harvestLog.findMany({
    include: { plantingLog: { include: { seed: true } } },
    orderBy: { harvestedDate: "desc" },
  });
  return NextResponse.json(logs);
}

export async function POST(req: NextRequest) {
  const data = await req.json();
  const log = await prisma.harvestLog.create({ data });
  return NextResponse.json(log);
}
