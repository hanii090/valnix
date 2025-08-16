import { headers } from "next/headers";
import { clerkClient } from "@clerk/nextjs/server";
import { Webhook } from "svix";

interface WebhookEvent {
  type: string;
  data: {
    userId?: string;
    priceId?: string;
    subscription?: { priceId?: string };
    lines?: { priceId?: string }[];
    items?: { priceId?: string }[];
    [key: string]: unknown;
  };
}

export async function POST(req: Request) {
  const raw = await req.text();
  const hdrs = await headers();
  const wh = new Webhook(process.env.CLERK_WEBHOOK_SECRET || "");

  let evt: WebhookEvent;
  try {
    evt = wh.verify(raw, {
      "svix-id": hdrs.get("svix-id") || "",
      "svix-timestamp": hdrs.get("svix-timestamp") || "",
      "svix-signature": hdrs.get("svix-signature") || "",
    }) as WebhookEvent;
  } catch {
    return new Response("Invalid", { status: 400 });
  }

  const type = evt.type as string;
  const userId = evt.data?.userId as string | undefined;
  const plan = mapPriceToPlan(evt);

  if (!userId) return new Response("Missing userId", { status: 400 });

  const client = await clerkClient();
  if (["subscription.created", "subscription.updated"].includes(type)) {
    await client.users.updateUser(userId, { publicMetadata: { plan } });
  }

  if (["subscription.canceled", "subscription.expired", "subscription.unpaid"].includes(type)) {
    await client.users.updateUser(userId, { publicMetadata: { plan: "free" } });
  }

  return new Response("ok");
}

function mapPriceToPlan(evt: WebhookEvent): "free" | "pro" | "business" {
  const priceId =
    evt.data.priceId ??
    evt.data.subscription?.priceId ??
    evt.data.lines?.[0]?.priceId ??
    evt.data.items?.[0]?.priceId;

  if (typeof priceId === "string") {
    if (priceId.includes("business")) return "business";
    if (priceId.includes("pro")) return "pro";
  }
  return "free";
}
