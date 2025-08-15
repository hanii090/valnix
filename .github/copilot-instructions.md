# Valnix – Final Implementation + Cleanup (Copilot, do all of this)

You are refactoring and finishing a production SaaS called **Valnix** (Next.js App Router + TypeScript + Tailwind + Shadcn + GSAP + Supabase + Clerk + Clerk Billing + OpenRouter/TogetherAI fallback).  

If anything below isn’t true in code, **implement or update it now**. Prefer small modules, strict typing, and clean commits.

---

## 1) How the website must work

### Public routes (no auth)
- `/` – Landing: hero, 6-tool showcase, testimonials, pricing teaser, CTA.
- `/pricing` – Plans with monthly/yearly toggle (see §2).
- `/plans` – Public gallery with search/filter, responsive grid, SEO + OG tags.
- `/plans/[slug]` – Public plan detail page.
- `/blog` – Blog index.
- `/blog/[slug]` – Blog post (MDX or Supabase).
- `/legal/*` – Terms, privacy.

### Private routes (Clerk auth required)
- `/dashboard` – Welcome, usage stats, quick access tiles, recent analyses.
- `/tools/competitor-analysis`
- `/tools/idea-refiner`
- `/tools/pitch-generator`
- `/tools/pitch-deck-builder`
- `/tools/market-validation`
- `/tools/plan-comparator`
- `/account` – Profile + **Clerk Billing** portal link, plan, usage.
- `/settings` – Theme/profile (optional).

### Nav rules
- Mobile menu shows **Login** when signed out; shows **{UserName}** when signed in. Don’t show both “Account” and name.
- Auth-guard all `/dashboard` and `/tools/*`. Redirect unauthenticated users to sign-in.
- No redirect loops. Middleware must whitelist public routes and static assets.

---

## 2) Pricing, plans, usage limits (Clerk Billing)

Plans + daily limits:
- **Free**: 3 generations/day
- **Starter**: £9.99/month → 50/day
- **Pro**: £17.99/month → 200/day

Rules:
- On each AI call, read current plan via **Clerk Billing** (or a synced Supabase row) and enforce daily limits.
- Show an **Upgrade** modal when limit hits.
- `/account` shows: current plan, next renewal, today’s usage, **Manage Billing** (Clerk portal).
- Implement `getPlanForUser(userId)` and `getRemainingGenerations(userId)` utils; use them in every tool.

Acceptance:
- Free users hard-blocked at 3/day with clear UI.
- Starter/Pro limits enforced across all tools.
- Billing portal opens and returns correctly.

---

## 3) Data model (Supabase + RLS)

Create tables with RLS (user can only see own rows; gallery is public read):

- `analysis`  
  `id uuid pk, user_id text, tool_name text, inputs jsonb, markdown_output text, raw_json jsonb, created_at timestamptz default now()`
- `usage`  
  `user_id text pk, date date pk, count int, plan_tier text`
- `public_plan`  
  `id uuid pk, created_by text, title text, category text, tags text[], summary text, markdown_output text, slug text unique, created_at timestamptz default now()`

Indexes: `analysis(user_id, created_at)`, `public_plan(slug)`.

---

## 4) AI layer (provider fallback + uniform output)

Create `src/lib/ai/getAIResponse.ts`:

- **DEV**: default to **OpenRouter free** model (or available free tier).
- **PROD primary**: **TogetherAI** (cost-effective capable model).
- **Fallback**: if primary fails/times out, automatically retry via the other provider.
- Always return `{ markdown: string, json: Record<string, any> }`.
- Add `temperature`, `max_tokens`, 2 retries, optional streaming.
- Each tool has its own prompt builder in `src/lib/ai/tools/*` and is imported by route handlers.

Acceptance:
- Tools keep working if one provider is down.
- Output format identical regardless of provider.

---

## 5) Tools – inputs, outputs, UX contracts

Common page UX (each under `/app/tools/<tool>/page.tsx` with `ToolShell`):
- Form inputs (Shadcn), submit → check usage → call AI → stream into `MarkdownRenderer`.
- Actions: **Save**, **Export PDF**, **Ask Follow-up**, **Publish to Gallery**.
- Save persists to `analysis`. Follow-ups append to `markdown_output` with a divider.

Return JSON shapes:

1. **Competitor Analysis**
   - Input: business description, market/region (opt).
   - Output: competitors (name/site/1-liner), SWOT table, pricing models, market map summary.
   - JSON: `{ competitors: Array<{name, url, blurb}>, swot, pricing_models: string[], summary }`.

2. **Idea Refiner**
   - Input: raw idea, target persona (opt), constraints (opt).
   - Output: Problem, Solution, Personas, Monetization, GTM, 5–10 Name ideas.
   - JSON: `{ problem, solution, personas: string[], monetization: string[], gtm: string[], names: string[] }`.

3. **Pitch Generator**
   - Input: idea.
   - Output: Elevator (75–125 words), one-liner (<= 20 words), tweet (<= 280 chars).
   - JSON: `{ elevator, one_liner, tweet }`.

4. **Pitch Deck Builder**
   - Input: problem, market, solution, traction, business model.
   - Output: 7 slides (Title, Problem, Solution, Market, Biz Model, Traction, Ask) with image suggestions.
   - JSON: `{ slides: Array<{title, bullets: string[], image_suggestion}>, note }`.

5. **Market Validation**
   - Input: concept, target market.
   - Output: score (0–100), opportunity analysis, risks, discovery questions.
   - JSON: `{ score: number, opportunity, risks: string[], questions: string[] }`.

6. **Plan Comparator**
   - Input: two ideas (A, B).
   - Output: side-by-side strengths, risks, recommendation.
   - JSON: `{ ideaA:{strengths:string[], risks:string[]}, ideaB:{strengths:string[], risks:string[]}, recommendation }`.

---

## 6) API routes (App Router)

Create handlers:

- `POST /api/ai/:tool`  
  Validate with Zod, check usage, call `getAIResponse`, save `analysis`, return `{ markdown, json, analysisId }`. Tools: `competitor-analysis`, `idea-refiner`, `pitch-generator`, `pitch-deck-builder`, `market-validation`, `plan-comparator`.
- `GET /api/usage` – current plan + remaining generations.
- `POST /api/usage/increment` – internal; increment after a successful AI call.
- `POST /api/plans/publish` – create `public_plan` from an `analysis` (title, category, tags[], summary), generate slug.
- `GET /api/plans` – paginated list with `q` and `tags`.
- `GET /api/plans/[slug]` – fetch detail by slug.
- `POST /api/export/pdf` – Convert Markdown to branded PDF; return file URL/stream.

All private APIs require Clerk auth. Provide typed error responses.

---

## 7) Blog (dynamic slugs)

- `/app/blog/page.tsx` (index), `/app/blog/[slug]/page.tsx` (detail).
- Source: `/content/blog/*.mdx` or Supabase `blog` table.
- Implement metadata per post, OG tags, and simple TOC.
- Blog index: card grid; detail: readable typographic layout.

---

## 8) Plan gallery UX

- `/plans` – search, filter tags, responsive grid with skeleton loading.
- Card: title, category, summary, tags, “View”.
- Detail `/plans/[slug]`: Markdown, author, created date, OG tags, CTA **Use this template** (prefills the relevant tool form).
- From a tool result: **Publish to Gallery** modal → calls `/api/plans/publish`.

---

## 9) UI polish + consistency

- Tailwind theme: dark UI, orange-yellow gradient accents; consistent scale (`pt-12 pb-16`, `rounded-2xl`).
- Shadcn for inputs, dialogs, dropdowns.
- GSAP micro-interactions: hero entrance, card reveals, hover scale, smooth sidebar.
- Fix Quick Actions layout and states.
- Mobile menu rule: show **Login** when signed out; show **{UserName}** menu when signed in (no duplicate “Account”).

---

## 10) Middleware + redirects

- `middleware.ts` with Clerk:
  - Public: `/`, `/pricing`, `/plans(.*)`, `/blog(.*)`, `/legal(.*)`
  - Private: `/dashboard(.*)`, `/tools(.*)`, `/account(.*)`
  - Ignore `/_next`, `/api/webhooks/*`, static files
- No 307 loops. Remove or fix conflicting redirects in `next.config.js`.

---

## 11) Error handling & loading

- Each `/tools/*` has `loading.tsx` and skeletons.
- API error toasts + inline states.
- Global 404 page, empty states (gallery, analyses).
- Log server errors with request id.

---

## 12) **Codebase hygiene & deprecations (remove unused/duplicate/old)**

Do all of these now:

- **Delete legacy Next.js folders**: remove `/pages`, legacy `/api` routes not used by App Router, `_app.tsx`, `_document.tsx`.
- **Prune duplicate components**: consolidate buttons, cards, modals under `components/ui` and delete duplicates in other folders.
- **Remove unused CSS/assets**: delete old styles, unused images/icons; keep a single `globals.css` + Tailwind layers.
- **Kill dead code**:
  - Add scripts:  
    ```json
    "scripts": {
      "lint": "next lint",
      "typecheck": "tsc --noEmit",
      "depcheck": "depcheck",
      "tsprune": "ts-prune"
    }
    ```
  - Run `depcheck` and `ts-prune`; remove unused deps/exports.
- **Unify constants**: centralize plan limits, routes, brand colors in `src/constants/*`.
- **Path aliases**: use `@/components`, `@/lib`, `@/app` in `tsconfig.json`.
- **TypeScript strict**: enable `"strict": true`, `"noImplicitAny": true`.
- **ESLint/Prettier**: fix all warnings; forbid unused vars; prefer `const`; no `any` unless justified.
- **API wrappers**: remove old fetch wrappers; use a single typed `http` util or direct `fetch` with Zod validation.
- **Migrate leftovers**: anything relying on Pages Router, legacy auth, or ad-hoc AI calls → migrate to App Router and the new AI util.
- **Console noise**: fix all React/Next warnings (keys, hydration, missing alt, etc.).

Acceptance:
- `npm run lint` and `npm run typecheck` pass clean.
- `depcheck` reports no unused deps; `ts-prune` minimal/no dead exports.
- No duplicate components/styles remain.

---

## 13) Acceptance checklist (E2E)

- ✅ Public pages render and are SEO-ready (landing/pricing/plans/blog).
- ✅ Blog slugs work.
- ✅ Plan gallery list + detail + publish works.
- ✅ All six tools submit, stream, save, export, and follow-ups append.
- ✅ Usage gating works: Free 3/day, Starter 50/day, Pro 200/day.
- ✅ Clerk Billing portal opens; plan changes reflect in gating.
- ✅ No redirect loops; mobile menu clean (no duplicate Account/name).
- ✅ AI fallback works (DEV: OpenRouter free; PROD: TogetherAI primary; cross-provider retry).

Commit message:  
`feat(valnix): finalize app flow, pricing enforcement, AI fallback, tools, gallery, blog, UI polish, and codebase cleanup`