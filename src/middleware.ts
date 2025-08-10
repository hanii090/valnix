import { clerkMiddleware, createRouteMatcher } from '@clerk/nextjs/server'

// Public routes including Clerk auth flows and callbacks
const isPublicRoute = createRouteMatcher([
  '/',
  '/pricing',
  '/plan-gallery',
  '/plans(.*)',
  '/auth(.*)',
  // Clerk OAuth/SSO callbacks and internal catch-alls
  '/auth/sign-in/sso-callback(.*)',
  '/auth/sign-up/sso-callback(.*)',
  '/sign-in(.*)',
  '/sign-up(.*)',
  '/api/auth(.*)',
  // Marketing/content
  '/about',
  '/blog(.*)',
  '/docs',
  '/support',
  '/contact',
  '/terms',
  '/privacy',
  '/templates(.*)'
])

export default clerkMiddleware(async (auth, req) => {
  if (isPublicRoute(req)) return
  await auth.protect()
})

export const config = {
  matcher: [
  '/((?!.*\\..*|_next|_vercel|_static|_document).*)',
    '/',
    '/(api|trpc)(.*)'
  ],
}
