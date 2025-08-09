# Stripe Setup Guide

This guide helps you configure Stripe for Valnix with subscriptions, webhooks, and environment variables.

## Prerequisites

- Stripe account (test mode is fine)
- STRIPE_SECRET_KEY (from Developers > API keys)
- App URL for redirect (NEXT_PUBLIC_APP_URL)

## 1) Create Products and Prices

Create two products with recurring prices in your desired currencies.

- Product: Starter
  - Price A: Monthly (e.g., GBP £9.99) → copy Price ID
  - Price B: Yearly (e.g., GBP £99.90) → copy Price ID
- Product: Pro
  - Price A: Monthly (e.g., GBP £17.99)
  - Price B: Yearly (e.g., GBP £179.90)

Optional: Create additional prices for other currencies (USD, EUR). Note each price gets its own Price ID.

## 2) Configure Environment Variables

Add these to your .env.local (use test keys/IDs first):

- STRIPE_SECRET_KEY=sk_test_...
- NEXT_PUBLIC_APP_URL=<http://localhost:3000>

Base price IDs (default currency):

- STRIPE_STARTER_MONTHLY_PRICE_ID=price_...
- STRIPE_STARTER_YEARLY_PRICE_ID=price_...
- STRIPE_PRO_MONTHLY_PRICE_ID=price_...
- STRIPE_PRO_YEARLY_PRICE_ID=price_...

Optional currency-specific overrides:

- STRIPE_STARTER_MONTHLY_PRICE_ID_USD=price_...
- STRIPE_STARTER_YEARLY_PRICE_ID_USD=price_...
- STRIPE_PRO_MONTHLY_PRICE_ID_USD=price_...
- STRIPE_PRO_YEARLY_PRICE_ID_USD=price_...
- STRIPE_STARTER_MONTHLY_PRICE_ID_EUR=price_...
- STRIPE_STARTER_YEARLY_PRICE_ID_EUR=price_...
- STRIPE_PRO_MONTHLY_PRICE_ID_EUR=price_...
- STRIPE_PRO_YEARLY_PRICE_ID_EUR=price_...

Display currency (optional, defaults to GBP):

- NEXT_PUBLIC_DEFAULT_CURRENCY=GBP | USD | EUR

## 3) Webhooks

Create a webhook endpoint in Stripe → Developers > Webhooks:

- URL: https://YOUR_DOMAIN/api/webhooks/stripe
- Events: checkout.session.completed, customer.subscription.updated, customer.subscription.deleted, invoice.payment_failed
- Signing secret: copy and set STRIPE_WEBHOOK_SECRET in your env

## 4) Test the Flow

- Sign in and open /pricing
- Upgrade to Starter or Pro
- Complete test checkout (use 4242 4242 4242 4242 in test mode)
- Verify:
  - Redirect to /dashboard
  - Subscription row updated in database
  - Clerk publicMetadata.plan updated (used for UI gating)

## 5) Proration and Plan Changes

- Upgrades/downgrades use proration when changing prices in-place
- If no subscription exists, it falls back to Checkout
- Portal is available at POST /api/billing { action: 'create-portal' }

## 6) Troubleshooting

- 503 Billing configuration incomplete → missing price IDs in env
- 401 Unauthorized → sign in required
- Webhook signature error → check STRIPE_WEBHOOK_SECRET
- No URL returned from checkout → verify price IDs and app URL

```text
Support: If stuck, check server logs in /api/billing and /api/webhooks/stripe, and verify all env vars.
```
