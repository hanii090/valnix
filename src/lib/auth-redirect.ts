import { redirect } from 'next/navigation'
import { safeRedirect } from './safe-redirect'

/**
 * Unified server-side sign-in redirect helper.
 * Centralizes sign-in path logic since Clerk v6 removed server redirectToSignIn export.
 * Prevents infinite redirect loops by sanitizing the next parameter.
 */
export function redirectToSignIn(returnTo?: string) {
  const basePath = '/auth/sign-in'
  const safeNext = safeRedirect(returnTo)
  
  if (safeNext !== '/dashboard') {
    const encoded = encodeURIComponent(safeNext)
    redirect(`${basePath}?next=${encoded}`)
  }
  redirect(basePath)
}
