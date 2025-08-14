import { currentUser, redirectToSignIn } from '@clerk/nextjs/server'
import { redirect } from 'next/navigation'
import { ADMIN_CONFIG } from './constants'

/**
 * Admin access control helper
 * Checks if the current user has admin privileges
 */
export async function requireAdmin() {
  const user = await currentUser()

  if (!user) {
    redirectToSignIn()
  }

  // Check if user is admin
  if (user.id !== ADMIN_CONFIG.ADMIN_USER_ID) {
    redirect('/dashboard')
  }

  return user
}

/**
 * Check if a user ID has admin privileges
 */
export function isAdmin(userId: string): boolean {
  return userId === ADMIN_CONFIG.ADMIN_USER_ID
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
