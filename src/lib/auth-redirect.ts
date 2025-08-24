import { redirect } from 'next/navigation'
import { getSafeRedirectUrl } from './safe-redirect'

/**
 * Unified server-side sign-in redirect helper.
 * Centralizes sign-in path logic since Clerk v6 removed server redirectToSignIn export.
 * Prevents infinite redirect loops by sanitizing the returnTo parameter.
 */
export function redirectToSignIn(returnTo?: string) {
  const basePath = '/auth/sign-in'
  const safeReturnTo = getSafeRedirectUrl(returnTo)
  
  if (safeReturnTo) {
    const encoded = encodeURIComponent(safeReturnTo)
    redirect(`${basePath}?redirect_url=${encoded}`)
  }
  redirect(basePath)
}
