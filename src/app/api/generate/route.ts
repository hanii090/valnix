import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { getUsageForUser, incrementUsageForUser } from "@/lib/usage";
import { getPlanDefinition } from "@/lib/plan";

export const runtime = "edge";

export async function POST(req: NextRequest) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Get user's current plan and usage
    const { count, plan } = await getUsageForUser(userId);
    const planDef = getPlanDefinition(plan);
    const dailyLimit = planDef.quota.generationsPerDay;

    // Check if user has exceeded their daily limit
    if (dailyLimit !== Infinity && count >= dailyLimit) {
      return NextResponse.json({
        error: "limit_exceeded",
        message: `Daily limit of ${dailyLimit} generations exceeded. Please upgrade your plan for more generations.`,
        upgradeUrl: "/pricing",
        currentUsage: count,
        limit: dailyLimit
      }, { status: 429 });
    }

    const { messages } = await req.json();

    // Increment usage before processing (optimistic)
    await incrementUsageForUser(userId, plan);

    const upstream = await fetch(process.env.MODEL_STREAM_ENDPOINT!, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.MODEL_API_KEY}`,
        Accept: "text/event-stream"
      },
      body: JSON.stringify({
        model: process.env.MODEL_ID || "gpt-5-mini",
        stream: true,
        messages
      })
    });

    if (!upstream.ok) {
      throw new Error(`Upstream API error: ${upstream.status}`);
    }

    return new Response(upstream.body, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache, no-transform",
        Connection: "keep-alive",
      },
    });
  } catch (error) {
    console.error("AI generation error:", error);
    return NextResponse.json(
      { error: "Failed to generate response" },
      { status: 500 }
    );
  }
}
