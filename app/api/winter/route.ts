import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const items = await prisma.winterChecklist.findMany({
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
  });
  return NextResponse.json(items);
}

export async function POST(req: NextRequest) {
  const data = await req.json();
  if (Array.isArray(data)) {
    await prisma.winterChecklist.deleteMany({ where: { isCustom: false } });
    await prisma.winterChecklist.createMany({ data });
    const items = await prisma.winterChecklist.findMany({ orderBy: [{ sortOrder: "asc" }] });
    return NextResponse.json(items);
  }
  const item = await prisma.winterChecklist.create({ data });
  return NextResponse.json(item);
}
