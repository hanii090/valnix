import { NextResponse } from 'next/server'
import { currentUser } from '@clerk/nextjs/server'

// Clerk Billing portal (placeholder): Clerk currently hosts its own customer portal.
// Until Clerk exposes a server API, simply instruct client to use Clerk's prebuilt portal via front-end (openUserProfile / billing UI).
export async function POST() {
  const user = await currentUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  return NextResponse.json({ unsupported: true, message: 'Use Clerk hosted portal via client SDK.' })
}
