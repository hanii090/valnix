# ✅ Phase 2 – Backend & Feature Implementation (Valnix SaaS)

This file documents the entire backend architecture and logic for **Valnix**, a premium AI-powered business planning SaaS. Use this to guide GitHub Copilot and development. Tech: Supabase (DB + RLS), Clerk (Auth), OpenRouter (AI), Stripe (Billing), PDF (Export).

---

## 🔐 Auth + Supabase Integration

**Objective:** Sync Clerk users with Supabase rows on registration.

### Tasks
- On Clerk user sign-up:
  - Insert a new row in `subscription` with `plan_name = Free`
  - Insert a new row in `usage` with today's date and `count = 0`

```ts
// Supabase Edge Function or serverless trigger
POST /api/sync-user
→ user_id (from Clerk)
→ insert into `subscription` and `usage`
```

### Prompt to Copilot

```ts
"On Clerk user registration, insert default rows into `subscription` and `usage` tables in Supabase using Clerk webhook + Supabase client."
```

---

## 🗃️ Supabase Database Schema

All tables must implement RLS and be linked to `user_id`.

```sql
-- analysis
id uuid PK, user_id, tool_name, inputs jsonb, markdown_output text, raw_json jsonb, created_at timestamp

-- usage
user_id, date, count, plan_tier

-- subscription
user_id, plan_name (Free/Starter/Pro/Business), stripe_id, renew_at

-- public_plan
plan_id, title, category, summary, markdown_output, created_by, public_url, created_at

-- referral
user_id, referral_code, referred_users (array)
```

### Prompt to Copilot

```ts
"Scaffold Supabase tables with RLS enabled. Each user should only be able to access their own rows. Index on created_at where necessary."
```

---

## 🤖 AI Tool Integration (OpenRouter)

### Universal Tool Pipeline

1. Accept form input
2. Format prompt string
3. Call OpenRouter API
4. Save result to `analysis` table
5. Increment `usage.count`
6. Return Markdown + JSON

### Example Prompt Format

```ts
# Tool: Competitor Analysis
## Business Idea:
{userInput}

## Respond in Markdown. Sections: Real Competitors (with logos + links), SWOT table, Pricing Models, Market Map
```

---

### Tool Order:

1. Competitor Analysis
2. Idea Refiner
3. Pitch Generator
4. Pitch Deck Builder
5. Market Validation
6. Plan Comparator

### Prompt to Copilot

```ts
"Create backend function to send prompt to OpenRouter API, return Markdown + structured JSON, and save result to Supabase `analysis`. Include retry + streaming support."
```

---

## 💾 PDF Export

### Requirements:

* Convert Markdown to styled PDF
* Include Valnix logo, brand colors, headers
* Table formatting, section breaks
* Add export button after each result

### Prompt to Copilot

```ts
"Create PDF export from Markdown using pdf-lib or @react-pdf/renderer. Add Valnix branding, dark mode layout, and downloadable file output."
```

---

## 📈 Usage Tracking

### Limits:

| Plan     | Daily Limit |
| -------- | ----------- |
| Free     | 5           |
| Starter  | 25          |
| Pro      | 100         |
| Business | ∞           |

### Logic:

* Get today's `usage.count`
* Compare with plan tier from `subscription`
* Block if over limit
* Auto-reset daily with Supabase scheduled job

### Prompt to Copilot

```ts
"Write logic to track AI tool usage per user. Compare count to their current plan's limit. Block generation and prompt upgrade if exceeded. Reset daily using cron."
```

---

## 💳 Stripe Subscription System

### Plans:

* Free (£0)
* Starter (£10/mo, £96/yr)
* Pro (£29/mo, £278.40/yr)
* Business (£79/mo, £758.40/yr)

### Webhook Events:

* `checkout.session.completed`: upgrade plan
* `invoice.payment_failed`: downgrade to Free
* `customer.subscription.deleted`: cancel plan

### Stripe Setup:

* Billing portal
* Upgrade modal when over limit
* `/billing` page (plan, usage, renew date)

### Prompt to Copilot

```ts
"Integrate Stripe with 4-tier subscription. Sync `subscription` table in Supabase on webhook events. Add billing UI with usage stats and Stripe customer portal link."
```

---

## 🌍 Plan Gallery Logic

### Features:

* Publish any `analysis` to `public_plan`
* User adds: title, summary, category
* Auto generate unique `public_url`
* Preview page supports SEO + OG image

### Prompt to Copilot

```ts
"Allow users to publish an analysis as a public plan. Create a new row in `public_plan` and generate a unique slug URL. Add Open Graph tags for sharing."
```

---

## 🧠 Follow-Up Interaction

### Features:

* Follow-up input below AI result
* Each new reply gets appended under that `analysis`
* Store in thread (inline or `followups` table)

### Prompt to Copilot

```ts
"Add follow-up input to each AI result. Send context + question to OpenRouter, return threaded Markdown response. Append to same `analysis` record."
```

---

## 🔒 Admin Access (Optional)

* Setup Supabase admin role
* Add `/admin` route with analytics
* View user activity, plan adoption, usage volume

---

## ✅ Backend Feature Checklist

* [ ] Clerk → Supabase sync
* [ ] Supabase schema + RLS
* [ ] Tool API integration (OpenRouter)
* [ ] PDF export logic
* [ ] Usage limit enforcement
* [ ] Stripe billing integration
* [ ] Plan publishing system
* [ ] Follow-up question threads

---

## 🧠 Copilot Prompt Summary

```ts
"You're now wiring the full backend of Valnix SaaS. Connect Clerk with Supabase, implement all database tables with RLS, and wire each tool to OpenRouter AI generation. Save all markdown and inputs to Supabase. Track usage by subscription tier with Stripe webhooks and enforce daily limits. Export Markdown results to PDF. Support plan publishing and threaded follow-up. Every tool must be secure, performant, and match the frontend architecture from Phase 1."
```
