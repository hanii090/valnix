import { NextRequest } from "next/server";

export const runtime = "edge";

export async function POST(req: NextRequest) {
  const { messages } = await req.json();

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

  return new Response(upstream.body, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
    }
  });
}
