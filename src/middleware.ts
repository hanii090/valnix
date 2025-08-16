import { clerkMiddleware } from '@clerk/nextjs/server'
import { isPublicPath, isPrivatePath } from '@/constants/routes'

export default clerkMiddleware(async (auth, req) => {
  const pathname = req.nextUrl.pathname
  if (isPublicPath(pathname)) return
  if (isPrivatePath(pathname)) {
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
