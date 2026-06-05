import { NextRequest, NextResponse } from "next/server";
import { callClaude } from "@/lib/claude";
import { prisma } from "@/lib/prisma";
import { hashString } from "@/lib/utils";

export async function POST(req: NextRequest) {
  try {
    const { feature, prompt, forceRefresh } = await req.json();

    if (!prompt) {
      return NextResponse.json({ error: "prompt required" }, { status: 400 });
    }

    const cacheKey = `${feature}:${hashString(prompt)}`;

    if (!forceRefresh) {
      const cached = await prisma.aICache.findUnique({ where: { cacheKey } });
      if (cached) {
        return NextResponse.json({ result: cached.response, cached: true });
      }
    }

    const result = await callClaude(prompt);

    await prisma.aICache.upsert({
      where: { cacheKey },
      update: { response: result },
      create: { cacheKey, feature, response: result },
    });

    return NextResponse.json({ result, cached: false });
  } catch (err) {
    console.error("AI route error:", err);
    return NextResponse.json({ error: "AI request failed" }, { status: 500 });
  }
}
