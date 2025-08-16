// Local augmentation to provide sessionClaims shape until official Clerk types include billing claim fields.
import '@clerk/nextjs/server'

declare module '@clerk/nextjs/server' {
  interface SessionAuthWithRedirect {
    sessionClaims?: Record<string, unknown> & { plan?: string; features?: string[] }
    userId?: string | null
  }
}

export {}
