import { NextRequest, NextResponse } from 'next/server'
import { currentUser } from '@clerk/nextjs/server'

// Clerk Billing handles checkout client-side (Hosted page / prebuilt components).
// This endpoint now simply validates auth & echoes plan for auditing; real upgrade should be triggered via Clerk Billing UI.
export async function POST(req: NextRequest) {
  const user = await currentUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const { plan } = await req.json().catch(() => ({}))
  if (!plan) return NextResponse.json({ error: 'Missing plan' }, { status: 400 })
  return NextResponse.json({ message: 'Use Clerk Billing client flow to upgrade', plan })
}
