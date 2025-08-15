import { clerkMiddleware, createRouteMatcher } from '@clerk/nextjs/server'

// Public routes including Clerk auth flows and callbacks
const isPublicRoute = createRouteMatcher([
  '/',
  '/pricing',
  '/plan-gallery',
  '/plans(.*)',
  '/auth(.*)',         // canonical auth namespace (sign-in, sign-up, callbacks)
  // Legacy fallback: remove /sign-in & /sign-up duplicates (now redirected under /auth/*)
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
