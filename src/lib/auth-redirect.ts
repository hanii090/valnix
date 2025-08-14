import { redirect } from 'next/navigation'

/**
 * Unified server-side sign-in redirect helper.
 * Centralizes sign-in path logic since Clerk v6 removed server redirectToSignIn export.
 */
export function redirectToSignIn(returnTo?: string) {
  const basePath = '/auth/sign-in'
  if (returnTo) {
    const encoded = encodeURIComponent(returnTo)
    redirect(`${basePath}?redirect_url=${encoded}`)
  }
  redirect(basePath)
}
