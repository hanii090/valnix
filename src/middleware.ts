import { clerkMiddleware, createRouteMatcher } from '@clerk/nextjs/server'

const isPublicRoute = createRouteMatcher([
  '/',
  '/pricing',
  '/plan-gallery',
  '/plans(.*)',
  '/auth(.*)',
  // Also allow legacy top-level auth routes used for redirects
  '/sign-in',
  '/sign-up',
  // Make tools public here so page-level logic can preserve redirect_url
  '/tools(.*)',
  '/api/plans(.*)',
  '/api/webhooks(.*)',
  '/api/auth(.*)',
  '/about',
  '/blog(.*)',
  '/docs',
  '/support',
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
