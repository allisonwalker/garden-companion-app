import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const data = await req.json();
  const item = await prisma.winterChecklist.update({
    where: { id: parseInt(params.id) },
    data: {
      ...data,
      completedAt: data.completed ? new Date() : null,
    },
  });
  return NextResponse.json(item);
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  await prisma.winterChecklist.delete({ where: { id: parseInt(params.id) } });
  return NextResponse.json({ ok: true });
}
