import { NextRequest, NextResponse } from 'next/server'
import { getSupabasePublic } from '@/lib/supabase'
import { currentUser } from '@clerk/nextjs/server'

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params

  const supabase = getSupabasePublic()
  const { data: plan, error } = await supabase
      .from('public_plan')
      .select('*')
      .eq('public_url', slug)
      .single()

    if (error || !plan) {
      return NextResponse.json(
        { error: 'Plan not found' },
        { status: 404 }
      )
    }

    return NextResponse.json({ plan })

  } catch (error) {
    console.error('Get plan error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const user = await currentUser()
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { slug } = await params

    // Ensure the plan belongs to the user
  const supabase = getSupabasePublic()
  const { data: plan, error: fetchErr } = await supabase
      .from('public_plan')
      .select('plan_id, created_by')
      .eq('public_url', slug)
      .single()

    if (fetchErr || !plan) {
      return NextResponse.json({ error: 'Plan not found' }, { status: 404 })
    }

    if (plan.created_by !== user.id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

  const { error: delErr } = await supabase
      .from('public_plan')
      .delete()
      .eq('plan_id', plan.plan_id)

    if (delErr) {
      console.error('Unpublish error:', delErr)
      return NextResponse.json({ error: 'Failed to unpublish' }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Delete plan error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
