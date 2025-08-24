import { NextResponse } from "next/server";
import { safeRedirect } from "@/lib/safe-redirect";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const next = safeRedirect(url.searchParams.get("next"));
  return NextResponse.redirect(new URL(next, url.origin));
}