import { clerkMiddleware, createRouteMatcher } from '@clerk/nextjs/server'
import { NextResponse } from 'next/server'

const isPublicRoute = createRouteMatcher([
  '/',
  '/pricing',
  '/plan-gallery',
  '/plans/(.*)',
  '/auth/(.*)',
  '/api/plans/(.*)',
  '/api/webhooks/(.*)',
  '/api/auth/(.*)',
  '/terms',
  '/privacy'
])

const isProtectedRoute = createRouteMatcher([
  '/dashboard(.*)',
  '/tools/(.*)',
  '/account(.*)',
  '/billing(.*)',
  '/admin(.*)',
  '/api/ai/(.*)',
  '/api/billing(.*)',
  '/api/export/(.*)',
  '/api/usage(.*)'
])

export default clerkMiddleware((auth, req) => {
  // Handle auth redirects
  if (req.nextUrl.pathname === '/auth' && auth().userId) {
    return NextResponse.redirect(new URL('/dashboard', req.url))
  }

  // Protect routes that are explicitly protected or not public
  if (isProtectedRoute(req) || !isPublicRoute(req)) {
    auth.protect()
  }
})

export const config = {
  matcher: ['/((?!.*\\..*|_next).*)', '/', '/(api|trpc)(.*)'],
}
