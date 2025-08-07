import { authMiddleware } from '@clerk/nextjs'
import { NextResponse } from 'next/server'
 
const publicPaths = [
  '/',
  '/pricing',
  '/plan-gallery',
  '/plans(.*)',
  '/auth(.*)',
  '/api/plans(.*)',
  '/api/webhooks(.*)',
  '/api/auth(.*)',
  '/about',
  '/blog',
  '/docs',
  '/support',
  '/terms',
  '/privacy',
  '/templates(.*)'
]
 
const middleware = authMiddleware({
  publicRoutes: publicPaths,
  ignoredRoutes: [
    '/_next',
    '/favicon.ico',
    '/api/webhooks'
  ]
})
 
export default middleware
 
export const config = {
  matcher: ['/((?!.+\\.[\\w]+$|_next).*)', '/', '/(api|trpc)(.*)']
}
}
}
}

export const config = {
  matcher: ['/((?!.*\\..*|_next).*)', '/', '/(api|trpc)(.*)'],
}
