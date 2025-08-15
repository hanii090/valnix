import { clerkMiddleware, createRouteMatcher } from '@clerk/nextjs/server'

// Public routes including Clerk auth flows and callbacks
const isPublicRoute = createRouteMatcher([
  '/',
  '/pricing',
  '/plans(.*)',
  '/blog(.*)',
  '/legal(.*)',
  '/auth(.*)',
  '/api/auth(.*)',
  '/about',
  '/contact',
  '/support',
  '/privacy',
  '/terms',
  '/templates(.*)'
])

const isPrivateRoute = createRouteMatcher([
  '/dashboard(.*)',
  '/tools(.*)',
  '/account(.*)'
])

export default clerkMiddleware(async (auth, req) => {
  if (isPublicRoute(req)) return
  if (isPrivateRoute(req)) {
    await auth.protect()
  }
})

export const config = {
  matcher: [
  '/((?!.*\\..*|_next|_vercel|_static|_document).*)',
    '/',
    '/(api|trpc)(.*)'
  ],
}
