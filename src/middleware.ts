import { NextResponse } from 'next/server'
import { auth, clerkMiddleware } from '@clerk/nextjs/server'
import type { PlanId } from '@/lib/plan'
import { isPublicPath, isPrivatePath } from '@/constants/routes'

interface SessionClaimsShape { plan?: string }
interface AuthShape { userId?: string | null; sessionClaims?: SessionClaimsShape }

export default clerkMiddleware(async (_auth, req) => {
  const pathname = req.nextUrl.pathname
  if (isPublicPath(pathname)) return
  if (isPrivatePath(pathname)) await _auth.protect()

  // Paywall example: gate all /tools routes for free users (they can still view limited daily generations inside tool UIs if you prefer finer control in UI)
  if (pathname.startsWith('/tools')) {
  const a = (await auth()) as unknown as AuthShape
  const plan = (a.sessionClaims?.plan as PlanId) || 'free'
    if (plan === 'free') {
      const url = req.nextUrl.clone()
      url.pathname = '/pricing'
      url.searchParams.set('upgrade','1')
      url.searchParams.set('redirect_url', pathname)
      return NextResponse.redirect(url)
    }
  }
})

export const config = { matcher: ['/((?!.*\\..*|_next|_vercel|_static|_document).*)','/','/(api|trpc)(.*)'] }
