import { clerkMiddleware, createRouteMatcher } from '@clerk/nextjs/server'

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
  '/admin(.*)',
  '/api/ai/(.*)',
  '/api/billing(.*)',
  '/api/export/(.*)',
  '/api/usage(.*)'
])

export default clerkMiddleware((auth, req) => {
  // Protect all non-public routes
  if (!isPublicRoute(req) || isProtectedRoute(req)) {
    auth().protect()
  }
})

export const config = {
  matcher: ['/((?!.*\\..*|_next).*)', '/', '/(api|trpc)(.*)'],
}
