# Auth Routing & Cleanup

This document explains the canonical authentication routing setup for Valnix.

## Canonical Paths
All authentication pages live under the `/auth` namespace:

- `/auth/sign-in` – Sign in
- `/auth/sign-up` – Sign up
- `/auth` – Smart redirect (server component) that sends an authenticated user to `/dashboard` or unauthenticated users to `/auth/sign-in` preserving optional `redirect_url`.

## Removed Legacy Routes
Previously duplicate placeholder routes existed under `(auth)/sign-in` and `(auth)/sign-up` returning `null` to avoid conflicts. These have been deleted to prevent ambiguous routing and accidental framework matching. We also had legacy allowances for `/sign-in` and `/sign-up` in `middleware.ts`. These have been removed so the **single source of truth** is `/auth/*`.

If external links or bookmarks still point to `/sign-in` or `/sign-up`, add lightweight edge redirects (see below) — not re‑introducing pages.

## Middleware Configuration
`src/middleware.ts` now whitelists `/auth(.*)` which covers sign-in, sign-up, SSO callbacks, etc. We no longer enumerate `/auth/sign-in/sso-callback` explicitly because the glob already includes it.

If you later need to special‑case only parts of Clerk's internal callback tree, you can add a narrower rule, but broad inclusion keeps maintenance low.

## Redirect Helper
Use `redirectToSignIn(returnTo?: string)` from `src/lib/auth-redirect.ts` instead of manually constructing sign-in URLs. This ensures consistent query param name `redirect_url`.

```
import { redirectToSignIn } from '@/lib/auth-redirect'

if (!userId) redirectToSignIn('/dashboard')
```

## Client-side Redirects
When client code detects an unauthenticated state, prefer router replace with encoded target:
```
router.replace(`/auth/sign-in?redirect_url=${encodeURIComponent(targetPath)}`)
```

## Adding Legacy Redirects (Optional)
If analytics show 404 hits to `/sign-in` or `/sign-up`, create tiny edge routes:
```
// src/app/sign-in/route.ts
import { NextResponse } from 'next/server'
export function GET(request: Request) {
  const url = new URL(request.url)
  const redirectUrl = url.searchParams.get('redirect_url')
  const dest = redirectUrl ? `/auth/sign-in?redirect_url=${encodeURIComponent(redirectUrl)}` : '/auth/sign-in'
  return NextResponse.redirect(dest, 308)
}
```
Repeat for `sign-up` adjusting path.

## Appearance & Reuse
Sign-in and sign-up UIs share supporting components:
- `ClerkLoader` – ephemeral progress bar while Clerk hydrates.
- `AuthSidePanel` – trust messaging; pulls plan/testimonial data from `constants.ts` to prevent drift.

Keep future additions (password reset, org invites, etc.) under `/auth/*`.

## Checklist After Changes
- [x] Removed placeholder duplicate routes.
- [x] Middleware simplified to single glob.
- [x] Documentation added (this file).
- [ ] (Optional) Add legacy edge redirects if external traffic requires it.

## Troubleshooting
1. 404 at `/auth/sign-in`: Ensure `src/app/auth/sign-in/page.tsx` exists and exported component is default.
2. Infinite redirect: Confirm `redirectToSignIn` not called when `userId` is present.
3. Callback blocked: Ensure `/auth(.*)` still in public route list in middleware.

---
Maintained: August 2025.
