"use client";

import { SignIn } from "@clerk/nextjs";
import { useSearchParams } from "next/navigation";
import { safeRedirect } from "@/lib/safe-redirect";

export default function Page() {
  const searchParams = useSearchParams();
  const next = safeRedirect(searchParams.get("next"));
  
  return (
    <div className="mx-auto max-w-md py-12">
      <SignIn 
        afterSignInUrl={next} 
        redirectUrl={next}
        signUpUrl="/sign-up"
      />
    </div>
  );
}
