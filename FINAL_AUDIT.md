# 📘 GitHub Copilot Instructions: Valnix Full Audit & Enhancements

You're acting as a full-stack code assistant for a production-grade AI SaaS product called **Valnix**, built using:

- **Next.js 15** with App Router
- **TypeScript**
- **Tailwind CSS**
- **Supabase** (PostgreSQL + RLS)
- **Clerk** for auth
- **OpenRouter API**
- **Stripe** for billing

---

## ✅ GOALS

### 1. Full System Audit

- Check every route and page exists and matches the intended project structure
- Validate public/private route protection using Clerk middleware
- Verify Supabase RLS policies are secure and enforced
- Confirm usage tracking logic is in place and per-plan limits work
- Check that PDF generation works with branded output
- Ensure Stripe webhooks sync correctly with Supabase user subscriptions

---

### 2. API Calls Audit

- **/api/ai/generate**
  - Handle streaming responses, errors, and retries
  - Return markdown + JSON output correctly
- **/api/export/pdf**
  - Convert markdown to PDF with branded layout
- **/api/billing**
  - Create Stripe checkout sessions
- **/api/webhooks/stripe**
  - Respond to all relevant subscription lifecycle events
- **/api/usage**
  - Return current usage, plan limits, and reset time

---

### 3. Add Global Animations & Micro Interactions

Use **GSAP** and **framer-motion**:

- Animate:
  - Hero section on homepage
  - Tool cards on hover and scroll-in
  - Dashboard stats with count-up animation
  - Modals and drawers
- Transitions:
  - Page transitions
  - Buttons and links
  - Sidebar open/close
- Add smooth scrolling and reveal effects

---

### 4. Plan & Pricing Enforcement

#### Plan Changes:
- **Free**: 3 AI generations/day
- **Premium**: £9.99/month
- **Pro**: £17.99/month

#### Tasks:
- Update Stripe with correct price IDs
- Update `.env.local` with new IDs
- Enforce plan checks in tool routes and usage tracking
- Update `/billing` and `/pricing` UI

---

### 5. Route Protection

#### Public Routes:
- `/`
- `/pricing`
- `/plans`
- `/plans/[slug]`

#### Private Routes (Require Auth):
- `/dashboard`
- `/tools/*`
- `/billing`
- `/api/ai/*`
- `/api/export/pdf`
- `/api/usage`

Use Clerk middleware to protect private routes.

---

### 6. Final QA Tasks

- Run locally (`npm run dev`)
- Test sign up → upgrade plan → downgrade → cancel
- Run tools and confirm limits per plan
- Export a plan to PDF and confirm styling
- Create and browse public plans
- Check Stripe billing portal and webhook events

---

### 🔧 Bonus (If Time Allows)

- Add SEO tags and Open Graph metadata
- Add loading skeletons for tools and dashboard
- Add API error boundaries and fallback UI
- Add a 404 page and empty state pages

---

## ✅ Commit Naming Guide

Use clear commit messages:

- `fix(auth): protect /tools route with Clerk`
- `feat(api): add usage enforcement for AI tools`
- `refactor(ui): animate dashboard widgets with GSAP`
- `chore(env): update Stripe price IDs for new plans`

---
