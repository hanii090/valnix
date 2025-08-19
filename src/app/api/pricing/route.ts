import { NextResponse } from 'next/server'
import { listPlans } from '@/lib/plan'

export async function GET() {
  return NextResponse.json({ plans: listPlans() })
}
