import { ADMIN_CONFIG } from './constants'

/**
 * Client-safe admin check - only checks against constants
 * For server-side admin operations, use the functions in admin.ts
 */
export function isAdminClient(userId?: string | null): boolean {
  if (!userId) return false
  return ADMIN_CONFIG.ADMIN_USER_IDS.includes(userId)
}
