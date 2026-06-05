import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const weekendDate = searchParams.get("weekendDate");
  const tasks = await prisma.taskLog.findMany({
    where: weekendDate ? { weekendDate: new Date(weekendDate) } : undefined,
    orderBy: [{ priority: "asc" }, { createdAt: "asc" }],
  });
  return NextResponse.json(tasks);
}

export async function POST(req: NextRequest) {
  const data = await req.json();
  if (Array.isArray(data)) {
    await prisma.taskLog.createMany({ data });
    const tasks = await prisma.taskLog.findMany({
      where: { weekendDate: new Date(data[0].weekendDate) },
    });
    return NextResponse.json(tasks);
  }
  const task = await prisma.taskLog.create({ data });
  return NextResponse.json(task);
}
