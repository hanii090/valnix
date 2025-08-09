import { clerkMiddleware, createRouteMatcher } from '@clerk/nextjs/server'

const isPublicRoute = createRouteMatcher([
  '/',
  '/pricing',
  '/plan-gallery',
  '/plans(.*)',
  '/auth(.*)',
  // Clerk OAuth/SSO callbacks must be public
  '/auth/sign-in/sso-callback(.*)',
  '/auth/sign-up/sso-callback(.*)',
  '/api/auth(.*)',
  // Also allow legacy top-level auth routes used for redirects
  '/sign-in',
  '/sign-up',
  // Tools are private per requirements
  '/api/plans(.*)',
  '/api/webhooks(.*)',
  '/about',
  '/blog(.*)',
  '/docs',
  '/support',
  '/contact',
  '/terms',
  '/privacy',
  '/templates(.*)'
])

import { NextResponse } from 'next/server'

export default clerkMiddleware((auth, req) => {
  if (!isPublicRoute(req)) {
    // For protected routes, enforce auth; this may redirect or throw 404 as needed.
    auth.protect()
  }
  return NextResponse.next()
})

export const config = {
  matcher: [
    '/((?!.*\\..*|_next).*)',
    '/',
    '/(api|trpc)(.*)'
  ],
}
