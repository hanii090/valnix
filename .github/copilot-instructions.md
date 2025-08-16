Absolutely—here’s a **copy-paste, single Copilot prompt** to run a **full repo cleanup + duplicate removal + dead-code purge** across your **Next.js (App Router) + TypeScript** monorepo or single app. It will cover front-end and back-end, keep only one canonical implementation per feature, and add guardrails so the site runs cleanly with zero type errors.

---

# ✅ Copilot Prompt: “Full-code audit & cleanup (dedupe, dead code, smooth build)”

> You are auditing and refactoring a production Next.js (App Router, TypeScript) SaaS called **Valnix**. Stack: Next.js + TS, Tailwind + shadcn/ui, Supabase (DB + RLS), Clerk (auth) + Clerk Billing, OpenRouter/TogetherAI (AI), Stripe/Clerk Billing (plans), GSAP animations.
>
> **Goal:** Remove duplicate implementations, unused code/assets, and outdated patterns in both frontend and backend; consolidate to one source-of-truth per feature; fix type errors; ensure a clean build/test pipeline; and make the app run smoothly without runtime errors. Keep functionality intact (or improved), DO NOT break plan gating or authentication.
>
> ## 0) Repo scan & inventory (write a short report in `docs/audit-summary.md`)
>
> * List all apps/packages, key directories, and any parallel/duplicate implementations (e.g., multiple `api/` clients, repeated hooks, duplicated components, “v1/v2” folders, experimental copies).
> * Identify unused pages, components, hooks, server actions, API routes, and assets (images/fonts).
> * Flag legacy stacks (e.g., pages router remnants, old Stripe webhooks if using Clerk Billing, old Supabase helpers, duplicate OpenRouter clients).
>
> ## 1) Standardize configuration (top-level)
>
> * Ensure TypeScript **strict** mode and incremental builds. Create or fix `tsconfig.json` with `"strict": true`, `"noUncheckedIndexedAccess": true`, `"exactOptionalPropertyTypes": true`.
> * ESLint + Prettier (or Biome) baseline: add a single `.eslintrc.cjs` + `.prettierrc` and remove duplicates. Extend `next/core-web-vitals` and `@typescript-eslint/recommended`.
> * Add **Zod**-based env schema `env.mjs` (server and client sections). Fail fast on missing or extra env vars. Keep only the secrets we actually use.
> * Lock Node, pnpm/npm versions. Ensure consistent package manager.
>
> ## 2) Dependency hygiene
>
> * Run and FIX results of: `depcheck`, `knip`, and `ts-prune`. Remove unused deps; replace deprecated ones; collapse duplicates (e.g., multiple fetch wrappers).
> * In `package.json` scripts, delete stale scripts and align on a single workflow: `dev`, `build`, `start`, `lint`, `typecheck`, `test`, `e2e`.
> * Upgrade Next.js + Clerk + Supabase client libraries to compatible stable versions. Keep Clerk Billing official approach if present; remove legacy Stripe-only code if we now rely on Clerk Billing.
>
> ## 3) Frontend dedupe & cleanup
>
> * **Components:** Merge duplicate UI components (buttons, cards, modals) into `/components/ui/*` (shadcn pattern). Delete duplicates elsewhere.
> * **Hooks:** Consolidate repeated hooks (`usePlan`, `useAuth`, `useAI`, `useFetch`) into `/hooks/*`. Remove shadow copies.
> * **Styles:** Keep a single `globals.css` + Tailwind config. Delete unused CSS files and dead classes.
> * **Pages (App Router):** Remove any leftover `pages/` router files. Ensure all routes are in `app/*`. Delete orphaned routes.
> * **Images/assets:** Remove unused images, SVGs, fonts. Optimize remaining assets.
> * **State & data fetching:** Standardize on a single client for API calls. If we use server actions, remove parallel client fetch utilities for the same endpoints.
>
> ## 4) Backend/API consolidation
>
> * **Route handlers:** In `app/api/*`, ensure one canonical route per resource. Remove v1/v2 duplicates; keep the newest + tested one.
> * **Server actions:** If both server actions and API routes exist for the same task, pick ONE pattern (prefer server actions for internal app mutations; public/external → API route). Delete the other.
> * **Supabase layer:** Create `lib/db.ts` and `lib/queries/*`. Centralize DB access and RLS-aware helpers. Remove ad-hoc Supabase clients scattered across the repo.
> * **AI clients:** Create `lib/ai/client.ts` that abstracts OpenRouter/TogetherAI; dedupe any other AI clients.
> * **Billing/plan source-of-truth:** Keep **one** plan mapping in `lib/plan.ts`. Remove any other plan constants scattered around. If Clerk Billing provides claims, read those; else mirror into `public_metadata.plan` and expose via session claims.
>
> ## 5) Auth & plan gating (keep; don’t break)
>
> * `middleware.ts`: Single gate for `/app` + `/tools/*`. Use Clerk’s `auth()` and session claims (`plan`, `features`). Remove alternative/old middlewares.
> * `lib/auth/plan-claims.ts`: Single helpers to read plan/features. All checks must depend on this. Delete duplicate guards.
> * Add server-side guard `lib/guards/requirePlan.ts`. Use everywhere in route handlers/server actions for defense-in-depth. Remove any parallel logic.
>
> ## 6) Error handling & runtime safety
>
> * Add **error boundaries** for critical routes: `/app`, `/tools/*`.
> * Wrap API routes and server actions with a small error utility that returns typed errors and proper HTTP status codes (e.g., 401/402/429/500).
> * Add a global `try/catch` in AI generation flows with user-friendly messages and logging to console in dev and to a single `logger.ts` in prod.
> * Ensure no unhandled promise rejections (`process.on('unhandledRejection')` in dev only).
>
> ## 7) Quotas & limits (keep working)
>
> * Keep (or add) a single `lib/usage.ts` that enforces daily quotas per plan. Remove duplicate usage counters.
> * Ensure the UI shows a consistent “X of Y used today” from this single source.
>
> ## 8) Build & test: must be clean
>
> * Fix **all** TS errors and ESLint violations (auto-fix where safe, otherwise refactor).
> * Add a **smoke test** page-level for each critical route using Playwright (or Cypress) in `/e2e`:
>
>   * Visit `/`, `/pricing`, `/app`, one tool page; validate content renders without console errors.
> * Add unit tests for plan helpers and usage limits (Vitest/Jest).
> * Ensure `pnpm build` (or npm/yarn) passes with zero warnings where possible.
>
> ## 9) CI pipeline (GitHub Actions)
>
> * Add `.github/workflows/ci.yml` with jobs: `install → lint → typecheck → test → build → e2e (optional)`.
> * Fail CI on any TS/ESLint errors, knip/depcheck issues, or failing tests.
> * Upload audit artifact: `docs/audit-summary.md`.
>
> ## 10) Remove leftovers & document
>
> * Delete any `old/`, `archive/`, `tmp/`, `playground/` folders.
> * Delete commented-out blocks and TODOs older than 30 days unless essential.
> * Update `README.md`: document the single sources-of-truth (plan, auth, db, ai), how to add a new tool, and how to run the project locally.
> * Produce a CHANGELOG entry summarizing major removals/merges.
>
> ## Acceptance criteria (do NOT skip)
>
> * `pnpm lint`, `pnpm typecheck`, and `pnpm build` all pass.
> * No duplicate implementations for: plan gating, AI client, Supabase client, or button/card components.
> * No unused dependencies (depcheck/knip clean).
> * App boots locally without runtime errors; core routes render; plan gating still works.
> * `docs/audit-summary.md` explains what was removed/merged and why.

---

## Helpful commands (optional to include in repo docs)

```bash
# list potential dead code
npx knip
npx ts-prune
npx depcheck

# fix eslint & format
pnpm lint --fix
pnpm format

# typecheck & build
pnpm typecheck
pnpm build
```

