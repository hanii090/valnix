import { currentUser, clerkClient } from "@clerk/nextjs/server";
import type { ClerkClient } from "@clerk/backend";

export async function POST(req: Request) {
  const user = await currentUser();
  if (!user) return new Response("Unauthorized", { status: 401 });

  const { priceId } = await req.json().catch(() => ({ priceId: undefined }));

  const client = await clerkClient();
  const { url } = await (client as ClerkClient & {
    billingPortal: {
      sessions: {
        create(params: {
          userId: string;
          priceId?: string;
          returnUrl: string;
        }): Promise<{ url: string }>;
      };
    };
  }).billingPortal.sessions.create({
    userId: user.id,
    // price targeting depends on Clerk API
    priceId,
    returnUrl: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard`,
  });

  return Response.json({ url });
}
