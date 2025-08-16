# Audit Summary (Initial Pass)

Date: 2025-08-16
Scope: Initial inventory & duplication hotspots before refactor.

## 0. Inventory
- Application: Single Next.js (App Router) app under `src/app`.
- Key top-level dirs: `src/app`, `src/lib`, `src/hooks`, `src/components`, `public`, `docs`, `supabase`.
- API routes: `src/app/api/*` (multiple subfolders: admin, ai, analytics, auth, billing, export, health, plans, pricing, sentry-example-api, usage, webhooks).
- Hooks: `src/hooks` contains: `useAIGeneration.ts`, `useAnalyticsQueue.ts`, `useAuth.ts`, `useFollowUp.ts`, `usePlan.ts`, `useUsageLimits.ts`.
- Plan/usage related libs (potential duplication): `src/lib/plan.ts`, `src/lib/plans.ts`, `src/lib/planUsage.ts`, `src/lib/usage.ts`, plus `src/lib/constants.ts` (PLAN_LIMITS) and `src/constants/plans.ts` (to review next pass).
- AI client(s): `src/lib/openrouter.ts`, `src/lib/getAIResponse.ts`, `src/services/ai/*` (not yet scanned) – likely duplication.
- Supabase client(s): `src/lib/supabase.ts` (need to confirm no additional scattered clients in services).
- Auth/plan gating: `src/middleware.ts`, guards under `src/lib/guards` (not yet enumerated), plan helpers spread across multiple files above.

## 1. Duplications / Parallel Implementations (Early Findings)
- Plan data spread across: `plan.ts` (PLANS minimal), `plans.ts` (RAW_PLANS marketing + clerk IDs), `constants.ts` (PLAN_LIMITS), `planUsage.ts`, `usage.ts`, and likely `src/constants/plans.ts` (pending review). Consolidation needed into a single canonical module (target: `lib/plan.ts` + `lib/usage.ts`).
- Daily quota logic duplicated: `getDailyQuota` (plan.ts) vs `getDailyLimit` (plans.ts) vs direct access to PLAN_LIMITS in usage/other files.
- Normalization / legacy mapping repeated in multiple files (`plans.ts`, `usage.ts`). Should centralize.
- Usage retrieval duplicated: `planUsage.ts` and parts of `usage.ts` overlap.
- AI response logic may be split (`getAIResponse.ts` + `openrouter.ts` + services). Need consolidation into `lib/ai/client.ts` (not yet created).

## 2. Configuration State
- TypeScript `strict: true` already enabled. Missing recommended hardening flags: `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`. Will add.
- Env validation exists in `src/lib/env.ts` (custom). Requirement: move to Zod-based schema (`env.mjs` pattern) – current file can be refactored or replaced.
- ESLint config present as `eslint.config.mjs` (needs review for rules alignment; Prettier config not yet seen). Will create unified `.eslintrc.cjs` + `.prettierrc` if necessary.

## 3. Scripts & Dependency Hygiene (Snapshot)
- Scripts include one-off smoke tests (`test:smoke`, `test:hook`, `test:usage`) but no unified `test` or `e2e` script per acceptance criteria. Need to create `test` (aggregate) and `e2e` (Playwright/Cypress) later.
- Extra maintenance scripts: `depcheck`, `tsprune` already defined.
- Need to verify unused deps after consolidation (pending run of depcheck/knip).

## 4. Gaps vs Target State
- Missing consolidated plan source-of-truth.
- Missing `lib/ai/client.ts` abstraction.
- Missing `lib/db.ts` and `lib/queries/*` structure; currently only `supabase.ts`.
- Absent error utility wrapper for API routes & consistent typed errors (there is `errors.ts` but usage unverified).
- No CI workflow file yet (expected `.github/workflows/ci.yml`).
- No test framework config (Jest/Vitest/Playwright) present yet.

## 5. Proposed Immediate Next Steps
1. Harden `tsconfig.json` with additional strictness flags.
2. Introduce Zod-based `env.mjs` (or convert existing `env.ts`) keeping backward compatibility exports (`env`).
3. Draft consolidation plan for plan/usage modules (mapping of current exports to future exports) inside this document to guide refactors.
4. Create placeholder `lib/ai/client.ts` that re-exports current OpenRouter logic (non-breaking), mark old files for deprecation.
5. Add unified test scripts (`test`, `e2e`) scaffolding (empty placeholder for now), and add Playwright config later.

## 6. Consolidation Plan (Draft)
- Canonical plan module: `lib/plan.ts` to export: `PlanId`, `PLAN_DEFINITIONS` (merge quota + features + marketing), `normalizePlan`, `getDailyQuota`, `getPlanDisplayData`.
- Deprecate: `plans.ts` (UI marketing aspects move), `planUsage.ts` (merge into `usage.ts`), overlapping functions in `usage.ts` to call canonical helpers.
- Maintain a single legacy compatibility map in `plan.ts` only.

## 7. Risks / Watchpoints
- Need to ensure Clerk Billing plan IDs preserved during merge (currently inside `plans.ts`).
- Usage enforcement must remain consistent; test with existing smoke scripts after refactor.
- Potential hidden references to `PLAN_LIMITS` in components or hooks—will require search before removal.

## 8. Pending Review / TODO
- Inspect `src/lib/constants.ts` and `src/constants/plans.ts` for overlapping plan info.
- Search for additional Supabase client instantiations.
- Enumerate guards and middleware logic to confirm single gating path.
- Inventory AI service duplicates under `src/services/ai`.

---
(Next commit: tsconfig hardening + env schema introduction)

## Update 2025-08-16 (Pass 2)

Implemented:

- Added stricter TS flags in `tsconfig.json`.
- Introduced Zod env validation (`env.mjs`) keeping existing `src/lib/env.ts` (will consolidate later).
- Created unified AI client abstraction `src/lib/ai/client.ts` wrapping existing streaming + non-streaming helpers.
- Added Prettier config and initial CI workflow file.

Planned Next:

1. Begin plan module consolidation (design merged shape + adapter exports).
2. Introduce guard helper `lib/guards/requirePlan.ts` centralizing gating logic.
3. Add error utility wrapper for API routes.
4. Scaffold test framework (choose Vitest) with initial unit tests for plan + usage helpers.
5. (In progress) Plan consolidation implemented in `lib/plan.ts`; follow-up removal of deprecated `plans.ts`, `planUsage.ts`, `constants` references pending search & replace + adapter layer if needed.
