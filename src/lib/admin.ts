import { currentUser } from '@clerk/nextjs/server'
import { redirect } from 'next/navigation'
import { ADMIN_CONFIG } from './constants'
import { redirectToSignIn } from '@/lib/auth-redirect'

/**
 * Admin access control helper
 * Checks if the current user has admin privileges
 */
export async function requireAdmin() {
  const user = await currentUser()

  if (!user) {
    redirectToSignIn()
  }

  const allowed = ADMIN_CONFIG.ADMIN_USER_IDS.includes(user!.id)
  if (!allowed) {
    redirect('/dashboard')
  }

  return user!
}

/**
 * Check if a user ID has admin privileges
 */
export function isAdmin(userId: string): boolean {
  return ADMIN_CONFIG.ADMIN_USER_IDS.includes(userId)
}

/**
 * Admin middleware for API routes
 */
export async function requireAdminAPI() {
  const user = await currentUser()

  if (!user || !isAdmin(user.id)) {
    return {
      error: 'Unauthorized - Admin access required',
      status: 403
    }
  }

  return { user }
}
