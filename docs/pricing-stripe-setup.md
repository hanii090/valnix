
# Stripe Pricing & Plan Integration Guide

## Overview

This document explains how Valnix integrates Stripe for SaaS plan management, what environment variables are required, and how to keep plan features in sync between backend and frontend.

---

## 1. Database Schema

- The `subscription` table now includes:
  - `stripe_customer_id`: Stripe Customer ID for each user
  - `stripe_subscription_id`: Stripe Subscription ID for active plan
- Plan tiers are managed via `plan_name` (e.g., Free, Pro, Plus, Business)

---

## 2. Required Environment Variables

Add these to your `.env` file (see `.env.example`):

```env

# Stripe API Keys
STRIPE_SECRET_KEY=sk_live_...
STRIPE_PUBLISHABLE_KEY=pk_live_...
STRIPE_WEBHOOK_SECRET=whsec_...

# Stripe Price IDs (from Stripe Dashboard)
STRIPE_PRICE_PRO=price_...
STRIPE_PRICE_PLUS=price_...
STRIPE_PRICE_BUSINESS=price_...
STRIPE_PRICE_STARTER=price_...
# Add one per plan/tier

# App Auth/DB
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=...
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...
```

---

## 3. Plan Features & Pricing Source-of-Truth

- All plan features and pricing should be defined in `src/lib/plan.ts` (or `lib/plan.ts`).
- The frontend pricing page and backend plan gating must import from this file.
- To add or change a plan, update this file and Stripe Price IDs in your env.

---

## 4. Stripe Webhooks

- Stripe webhooks must be configured to notify your backend of subscription events (created, updated, canceled, payment failed).
- Webhook handler should update `subscription` table accordingly (plan_name, stripe_subscription_id, etc).
- Use `STRIPE_WEBHOOK_SECRET` to verify webhook signatures.

---

## 5. Testing & Local Development

- Use Stripe test keys for local/dev.
- Use [Stripe CLI](https://stripe.com/docs/stripe-cli) to forward webhooks:  
  `stripe listen --forward-to localhost:3000/api/webhooks/stripe`
- Test all plan upgrades/downgrades and ensure frontend reflects changes.

---

## 6. Adding/Changing Plans

1. Create new Price in Stripe Dashboard.
2. Add new `STRIPE_PRICE_*` env var.
3. Update `lib/plan.ts` with new plan and features.
4. Deploy and test.

---

## 7. Security & Compliance

- Never expose `STRIPE_SECRET_KEY` to the client.
- Only use `STRIPE_PUBLISHABLE_KEY` in frontend code.
- Ensure all plan gating is enforced server-side as well as client-side.

---

## 8. Support

For questions, see Stripe docs or contact the Valnix engineering team.
