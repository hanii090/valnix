import { currentUser } from "@clerk/nextjs/server";

const ORDER = { free: 0, pro: 1, business: 2 } as const;

type Plan = keyof typeof ORDER;

export async function PlanGate({
  minPlan,
  children,
}: {
  minPlan: Plan;
  children: React.ReactNode;
}) {
  const user = await currentUser();
  const plan = (user?.publicMetadata?.plan as Plan) || "free";
  if (ORDER[plan] < ORDER[minPlan]) {
    return (
      <div className="rounded border p-4">
        This tool requires {minPlan}. <a href="/pricing" className="underline">Upgrade</a>
      </div>
    );
  }
  return <>{children}</>;
}
