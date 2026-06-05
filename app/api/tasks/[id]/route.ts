import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const data = await req.json();
  const task = await prisma.taskLog.update({
    where: { id: parseInt(params.id) },
    data: {
      ...data,
      completedAt: data.completed ? new Date() : null,
    },
  });
  return NextResponse.json(task);
}
