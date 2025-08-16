'use server'
import { currentUser } from '@clerk/nextjs/server'

export async function forceRefreshSession() {
  await currentUser()
  return { ok: true }
}
