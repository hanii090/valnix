# Environment Variables Configuration Guide

## Required Environment Variables

Copy this to your `.env.local` file and fill in the values:

```bash
# Clerk Auth (✅ Already configured)
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/auth/sign-in
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/auth/sign-up
NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL=/dashboard
NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL=/dashboard
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
CLERK_SECRET_KEY=sk_test_...
CLERK_WEBHOOK_SECRET=whsec_...

# Supabase (✅ Already configured)
SUPABASE_SERVICE_ROLE_KEY=eyJhbGci...
NEXT_PUBLIC_SUPABASE_URL=https://...
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGci...

# OpenRouter (✅ Already configured)
OPENROUTER_API_KEY=sk-or-v1-...

# Admin Configuration (⚠️ Needs your Clerk User ID)
ADMIN_USER_ID=user_YOUR_ACTUAL_CLERK_ID_HERE

# Stripe (⚠️ Needs configuration for billing)
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...

# Stripe Price IDs (⚠️ Create these in Stripe Dashboard)
STRIPE_STARTER_MONTHLY_PRICE_ID=price_...
STRIPE_STARTER_YEARLY_PRICE_ID=price_...
STRIPE_PRO_MONTHLY_PRICE_ID=price_...
STRIPE_PRO_YEARLY_PRICE_ID=price_...
STRIPE_BUSINESS_MONTHLY_PRICE_ID=price_...
STRIPE_BUSINESS_YEARLY_PRICE_ID=price_...

# App Configuration (✅ Already configured)
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

## How to Get Your Admin User ID

1. Sign into your app at http://localhost:3000
2. Open browser dev tools (F12)
3. Go to Application tab → Cookies
4. Find the `__session` cookie value, which contains your user ID
5. Or check the Network tab for any API call and look for the user ID in headers
6. Replace `user_YOUR_ACTUAL_CLERK_ID_HERE` with your actual ID

## Stripe Setup (Optional - for billing)

1. Create Stripe account at https://stripe.com
2. Switch to Test Mode
3. Copy API keys from Dashboard → Developers → API Keys
4. Create products for Starter ($10), Pro ($29), Business ($79) plans
5. Copy price IDs for monthly/yearly billing
6. Set up webhooks pointing to your domain + `/api/webhooks/stripe`

## Testing Without Stripe

The app works fully without Stripe configuration:
- Users automatically get Free plan (5 daily AI generations)
- All AI tools work
- PDF export works  
- Plan gallery works
- Admin dashboard works

You only need Stripe when ready to charge customers.
