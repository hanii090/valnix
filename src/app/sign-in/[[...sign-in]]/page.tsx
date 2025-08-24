"use client";

import { SignIn } from "@clerk/nextjs";
import { useSearchParams, useRouter } from "next/navigation";
import { useEffect } from "react";
import { getSafeClientRedirectUrl, wouldCreateRedirectLoop } from "@/lib/safe-redirect";

export default function Page() {
  const searchParams = useSearchParams();
  const router = useRouter();
  
  useEffect(() => {
    // Check for redirect loops and prevent them
    const redirectUrl = searchParams.get("redirect_url");
    if (redirectUrl && wouldCreateRedirectLoop(redirectUrl)) {
      // If there's a redirect loop, redirect to dashboard instead
      router.replace("/dashboard");
      return;
    }
  }, [searchParams, router]);

  // Get the safe redirect URL for Clerk
  const redirectUrl = getSafeClientRedirectUrl(searchParams.get("redirect_url"));
  
  return (
    <div className="mx-auto max-w-md py-12">
      <SignIn 
        afterSignInUrl={redirectUrl} 
        redirectUrl={redirectUrl}
      />
    </div>
  );
}
