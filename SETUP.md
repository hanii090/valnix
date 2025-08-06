# Valnix - Complete Setup Guide

## 🚀 Phase 2 Implementation Status

**✅ Phase 2 is COMPLETE!** All backend functionality has been implemented. This guide helps you configure the final details.

## 📋 Prerequisites

1. **Clerk Account** - Authentication (✅ Configured)
2. **Supabase Project** - Database (✅ Configured)  
3. **OpenRouter Account** - AI Generation (✅ Configured)
4. **Stripe Account** - Billing (⚠️ Needs configuration)

## 🔧 Environment Variables Setup

### Current Status (.env.local):

```bash
# ✅ WORKING - Clerk Auth
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
CLERK_SECRET_KEY=sk_test_...
CLERK_WEBHOOK_SECRET=whsec_...

# ✅ WORKING - Supabase  
NEXT_PUBLIC_SUPABASE_URL=https://cepmgcek...
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGci...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGci...

# ✅ WORKING - OpenRouter
OPENROUTER_API_KEY=sk-or-v1-...

# ⚠️ NEEDS SETUP - Stripe
STRIPE_SECRET_KEY=
STRIPE_WEBHOOK_SECRET= 
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=

# ⚠️ NEEDS SETUP - Stripe Price IDs
STRIPE_STARTER_MONTHLY_PRICE_ID=
STRIPE_STARTER_YEARLY_PRICE_ID=
STRIPE_PRO_MONTHLY_PRICE_ID=
STRIPE_PRO_YEARLY_PRICE_ID=
STRIPE_BUSINESS_MONTHLY_PRICE_ID=
STRIPE_BUSINESS_YEARLY_PRICE_ID=

# ✅ WORKING - App Config
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

## 💳 Stripe Setup (Required for Billing)

### 1. Create Stripe Account
- Go to [stripe.com](https://stripe.com) and create account
- Switch to **Test Mode** for development

### 2. Get API Keys
- Dashboard → Developers → API Keys
- Copy **Publishable key** → `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`
- Copy **Secret key** → `STRIPE_SECRET_KEY`

### 3. Create Products & Prices
Create these products in Stripe Dashboard → Products:

**Starter Plan ($10/month, $96/year)**
- Monthly Price ID → `STRIPE_STARTER_MONTHLY_PRICE_ID`
- Yearly Price ID → `STRIPE_STARTER_YEARLY_PRICE_ID`

**Pro Plan ($29/month, $278.40/year)**  
- Monthly Price ID → `STRIPE_PRO_MONTHLY_PRICE_ID`
- Yearly Price ID → `STRIPE_PRO_YEARLY_PRICE_ID`

**Business Plan ($79/month, $758.40/year)**
- Monthly Price ID → `STRIPE_BUSINESS_MONTHLY_PRICE_ID`  
- Yearly Price ID → `STRIPE_BUSINESS_YEARLY_PRICE_ID`

### 4. Configure Webhooks
- Dashboard → Developers → Webhooks
- Add endpoint: `https://your-domain.com/api/webhooks/stripe`
- Select events: `customer.subscription.created`, `customer.subscription.updated`, `customer.subscription.deleted`
- Copy **Signing secret** → `STRIPE_WEBHOOK_SECRET`

## 👨‍💼 Admin Access Setup

### Update Admin User ID

1. Sign up/login to your app to get your Clerk User ID
2. Check browser dev tools → Application → Cookies → `__session` for user ID
3. Update these files with your actual Clerk User ID:

```bash
# Files to update:
src/app/admin/page.tsx
src/app/admin/users/page.tsx  
src/app/admin/plans/page.tsx
src/app/admin/logs/page.tsx

# Replace this line in each file:
const ADMIN_USER_ID = 'user_2qxxxxxxx' // Replace with your actual Clerk user ID
```

## 🗄️ Database Setup (Already Complete)

The Supabase schema is already deployed. If you need to reset:

```sql
-- Run supabase/schema.sql in Supabase SQL Editor
```

## 🚀 Deployment Checklist

### Local Development
1. ✅ Install dependencies: `npm install`
2. ⚠️ Configure Stripe environment variables
3. ⚠️ Update admin user ID
4. ✅ Run development server: `npm run dev`

### Production (Vercel)
1. Deploy to Vercel
2. Add all environment variables in Vercel dashboard
3. Update `NEXT_PUBLIC_APP_URL` to production domain
4. Update Stripe webhook URL to production domain
5. Update Clerk settings for production domain

## 🔍 Feature Test Checklist

### ✅ Authentication
- [x] Sign up with email/Google
- [x] Sign in/out
- [x] Protected routes

### ✅ AI Tools (All 6 Working)
- [x] Competitor Analysis
- [x] Idea Refiner
- [x] Pitch Generator  
- [x] Pitch Deck Builder
- [x] Market Validation
- [x] Plan Comparator

### ✅ Usage Tracking
- [x] Daily limits by plan (5/25/100/∞)
- [x] Usage counter updates
- [x] Limit enforcement

### ✅ Plan Gallery
- [x] Publish analyses to gallery
- [x] Public plan viewing
- [x] Category filtering

### ✅ PDF Export
- [x] Export analyses to PDF
- [x] Custom branding

### ⚠️ Billing (Needs Stripe setup)
- [ ] Subscription checkout
- [ ] Plan upgrades/downgrades
- [ ] Billing portal
- [ ] Webhook processing

### ✅ Admin Dashboard
- [x] User management
- [x] Plan oversight
- [x] Usage logs

## 🎯 Quick Start

If you want to test without Stripe:
1. All AI tools work with Free plan (5 daily uses)
2. Users get automatically created with Free plan
3. PDF export works
4. Plan gallery works
5. Admin dashboard works

To enable full billing:
1. Set up Stripe account
2. Add environment variables
3. Create products & prices
4. Configure webhooks

## 🛠️ Architecture Overview

```
Frontend (Next.js 14)
├── Pages: /, /pricing, /dashboard, /tools/[tool], /admin
├── Components: UI, Tools, Dashboard, Admin
└── Auth: Clerk middleware + route protection

Backend APIs  
├── /api/ai/generate - AI tool processing
├── /api/billing - Stripe checkout & portal
├── /api/webhooks/clerk - User sync
├── /api/webhooks/stripe - Billing events
├── /api/export/pdf - PDF generation
├── /api/plans - Plan gallery management
└── /api/usage - Usage tracking

Database (Supabase)
├── analysis - AI results storage
├── usage - Daily usage tracking  
├── subscription - User plans
├── public_plan - Gallery plans
└── referral - Referral system

External Services
├── Clerk - Authentication
├── Supabase - Database + RLS
├── OpenRouter - AI Generation
└── Stripe - Billing & Subscriptions
```

## 🎉 You're Ready!

Phase 2 is complete. The app is fully functional with or without Stripe configuration. Set up Stripe when you're ready to start charging customers!
