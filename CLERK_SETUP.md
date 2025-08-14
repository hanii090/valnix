# Clerk Billing & Plan Integration Setup

This document explains how to configure Clerk for Valnix with the Free, Pro, and Plus plans and make sure plan changes sync to Supabase.

## 1. Required Environment Variables
Add to `.env.local` (already added for Pro & Plus IDs):

```
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=...
CLERK_SECRET_KEY=...
CLERK_WEBHOOK_SECRET=...
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/auth/sign-in
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/auth/sign-up
NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL=/dashboard
NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL=/dashboard
NEXT_PUBLIC_CLERK_PRO_PLAN_ID=cplan_31GLXbhXTJol5E5UJ9wqf6qF2Ql
NEXT_PUBLIC_CLERK_PLUS_PLAN_ID=cplan_31GMab3kADXPRNMbUQxlSe4SSKU
```

(Other env vars: Supabase, Stripe, OpenRouter etc – see `src/lib/env.ts`).

## 2. Create Plans in Clerk Dashboard
1. Go to Clerk Dashboard → Billing (or Beta Billing section).
2. Create two paid plans:
   - Pro (monthly) – use the plan ID shown by Clerk (matches `NEXT_PUBLIC_CLERK_PRO_PLAN_ID`).
   - Plus (monthly) – use the plan ID shown by Clerk (matches `NEXT_PUBLIC_CLERK_PLUS_PLAN_ID`).
3. (Optional) Add yearly intervals if supported; adjust code later to differentiate if Clerk exposes separate plan IDs per interval.

## 3. Redirect URLs (Before / After Sign-In/Up)
Configured via env:
- Sign in URL: `/auth/sign-in`
- Sign up URL: `/auth/sign-up`
- After sign-in: `/dashboard`
- After sign-up: `/dashboard`

Verify in Clerk Dashboard → Appearance / URLs that these match. The Next.js routes already exist.

## 4. Webhook Configuration
Set up a Clerk webhook so subscription changes propagate to Supabase.

### Endpoint
```
POST https://YOUR_DOMAIN/api/webhooks/clerk
```
(Local dev: `http://localhost:3000/api/webhooks/clerk`.)

### Secret
Use the value in `CLERK_WEBHOOK_SECRET`.

### Events to Subscribe To
At minimum:
- `user.created`
- `user.deleted`
- `billing.subscription.created`
- `billing.subscription.updated`
- `billing.subscription.deleted`

If available, also add:
- `billing.subscription.paused`
- `billing.subscription.resumed`

### Test
Use Clerk's Send Test Event tooling to send `billing.subscription.updated` with your Pro plan ID, confirm Supabase table `subscription` updates `plan_name` to `Pro`.

## 5. How Plan Mapping Works
Code in `src/app/api/webhooks/clerk/route.ts`:
- Reads `plan.id` (or `plan_id`) from the billing event payload.
- Compares to env `NEXT_PUBLIC_CLERK_PRO_PLAN_ID` → sets `plan_name = 'Pro'`.
- Compares to env `NEXT_PUBLIC_CLERK_PLUS_PLAN_ID` → sets `plan_name = 'Plus'`.
- On deleted / canceled / unpaid statuses, resets to `Free`.
- Legacy values `Starter` and `Business` still accepted and normalized elsewhere.

## 6. Supabase Schema Constraint
`subscription.plan_name` allowed values now: `Free, Starter, Pro, Plus, Business`.
If your production DB still lacks `Plus`, run:
```sql
ALTER TABLE public.subscription DROP CONSTRAINT IF EXISTS subscription_plan_name_check;
ALTER TABLE public.subscription
  ADD CONSTRAINT subscription_plan_name_check
  CHECK (plan_name IN ('Free','Starter','Pro','Plus','Business'));
```
(Optional) Backfill legacy rows:
```sql
UPDATE public.subscription SET plan_name = 'Pro' WHERE plan_name = 'Starter';
UPDATE public.subscription SET plan_name = 'Plus' WHERE plan_name = 'Business';
```

## 7. Frontend Pricing
- Pricing cards read from `PRICING_PLANS` (`src/lib/plans.ts`).
- Clerk Checkout buttons use `clerkPlanId` (populated from env). Make sure both env IDs are set before build.

## 8. Adding Yearly Plans (Optional)
If Clerk issues separate plan IDs for yearly:
1. Add env vars: `NEXT_PUBLIC_CLERK_PRO_YEARLY_PLAN_ID`, `NEXT_PUBLIC_CLERK_PLUS_YEARLY_PLAN_ID`.
2. Extend the webhook to detect interval and map accordingly.
3. Adjust UI to show savings (already supports monthly/year toggle; currently uses static yearlyPrice numbers).

## 9. Testing Checklist
| Action | Expected |
|--------|----------|
| New user signs up | `subscription` row with `Free` & usage row created |
| Upgrade to Pro via checkout | Webhook sets `plan_name=Pro` |
| Upgrade to Plus | Webhook sets `plan_name=Plus` |
| Cancel subscription | Webhook resets to `Free` |
| Tool access restricted | Non-included tools redirect to pricing |

## 10. Troubleshooting
- 403 from webhook: ensure proper `svix-*` headers (Clerk sends these automatically) and secret matches.
- Plan not updating: check event payload in Clerk dashboard; confirm `plan.id` matches env var exactly.
- Checkout button disabled: missing env plan ID at build time.

## 11. Security Notes
- Do NOT expose service role key client-side.
- Webhook immediately returns 400 if Svix signature headers are missing.
- Consider rate limiting the webhook endpoint if abused.

## 12. Next Steps (Optional Enhancements)
- Add email notifications on upgrade/downgrade.
- Record subscription history in a separate audit table.
- Show renewal date (extend webhook to store `renew_at` if provided by Clerk Billing payload).

---
Maintainer: Update this doc if Clerk Billing payload structure changes.
