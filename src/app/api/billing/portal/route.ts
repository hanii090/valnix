import { currentUser, clerkClient } from "@clerk/nextjs/server";

export async function POST(req: Request) {
  const user = await currentUser();
  if (!user) return new Response("Unauthorized", { status: 401 });

  const { priceId } = await req.json().catch(() => ({ priceId: undefined }));

  const client = await clerkClient();
  // @ts-expect-error billingPortal typings may not yet be in the SDK
  const { url } = await client.billingPortal.sessions.create({
    userId: user.id,
    // price targeting depends on Clerk API
    priceId,
    returnUrl: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard`,
  });

  return Response.json({ url });
}
