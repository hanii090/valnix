# Billing & Plan Gating

Source of truth: Clerk session token claims (plan + features). Inject via Clerk Dashboard → Sessions → Customize session token:

```
{ "plan": "{{user.public_metadata.plan}}", "features": "{{user.public_metadata.features}}" }
```

Helpers:
* `lib/plan.ts` – canonical lightweight plan map
* `lib/auth/plan-claims.ts` – claim & fallback readers
* `lib/guards/requirePlan.ts` – server-side enforcement

After upgrade: user redirected to `/billing/success` → `session.reload()` → UI reflects new plan instantly (no 60s delay).

Middleware gating (`src/middleware.ts`): redirects free users from `/tools/*` to pricing with upgrade params.

API defense: AI routes require higher plan for premium quality tiers, returning 402 Payment Required.

Quotas: existing `usage.ts` still authoritative for per-day counts. Future unification can read from `getDailyQuota` in `lib/plan.ts`.

Add feature flag:
1. Add feature name to plan in `lib/plan.ts`.
2. Check claim features on client before rendering.
3. Optionally enforce with `requirePlan` or explicit feature test server-side.

Manual tests:
1. Free user → `/tools/...` → redirected.
2. Upgrade → `/billing/success` → redirected to dashboard with new plan.
3. Attempt premium quality while free → 402 upgrade message.
4. Downgrade (edit public metadata + reload) → gating returns.

Troubleshooting: If plan claim stale, revisit billing success page or call `session.reload()` manually.
