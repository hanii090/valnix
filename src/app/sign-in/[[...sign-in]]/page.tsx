import { SignIn } from "@clerk/nextjs";

export default function Page() {
  return (
    <div className="mx-auto max-w-md py-12">
      <SignIn afterSignInUrl="/dashboard" redirectUrl="/dashboard" />
    </div>
  );
}
