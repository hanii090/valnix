"use client";

import { SignUp } from "@clerk/nextjs";
import { useSearchParams } from "next/navigation";
import { safeRedirect } from "@/lib/safe-redirect";

export default function Page() {
  const searchParams = useSearchParams();
  const next = safeRedirect(searchParams.get("next"));
  
  return (
    <div className="mx-auto max-w-md py-12">
      <SignUp 
        afterSignUpUrl={next} 
        redirectUrl={next}
        signInUrl="/sign-in"
      />
    </div>
  );
}
