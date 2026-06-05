import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// Singleton pattern — always upsert row id=1
export async function GET() {
  const layout = await prisma.siteLayout.findFirst({ orderBy: { id: "asc" } });
  return NextResponse.json(layout ?? null);
}

export async function PUT(req: NextRequest) {
  const data = await req.json();
  const layout = await prisma.siteLayout.upsert({
    where: { id: 1 },
    update: data,
    create: { id: 1, ...data },
  });
  return NextResponse.json(layout);
}
