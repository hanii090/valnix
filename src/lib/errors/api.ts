// Unified API error helper
import { NextResponse } from 'next/server'

export class ApiError extends Error {
  status: number
  code: string
  meta?: Record<string, unknown>
  constructor(status: number, code: string, message: string, meta?: Record<string, unknown>) {
    super(message)
    this.status = status
    this.code = code
    if (meta) this.meta = meta
  }
}

export function jsonError(err: unknown) {
  if (err instanceof ApiError) {
    return NextResponse.json({ error: err.code, message: err.message, meta: err.meta }, { status: err.status })
  }
  console.error('[UNHANDLED_API_ERROR]', err)
  return NextResponse.json({ error: 'INTERNAL_ERROR', message: 'Something went wrong.' }, { status: 500 })
}

export const E = {
  unauthenticated: () => new ApiError(401, 'UNAUTHENTICATED', 'Login required'),
  unauthorized: () => new ApiError(403, 'FORBIDDEN', 'Not allowed'),
  paywall: () => new ApiError(402, 'PAYWALL', 'Upgrade required'),
  rateLimited: () => new ApiError(429, 'RATE_LIMITED', 'Too many requests'),
  badRequest: (msg = 'Invalid request', meta?: Record<string, unknown>) => new ApiError(400, 'BAD_REQUEST', msg, meta)
}
