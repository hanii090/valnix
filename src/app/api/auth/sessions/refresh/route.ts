import { NextResponse } from 'next/server'

// Tiny no-op refresh endpoint to allow client-side "Refresh sessions" button
export async function POST() {
  // Intentionally do nothing; return 204 No Content
  return new NextResponse(null, { status: 204 })
}
