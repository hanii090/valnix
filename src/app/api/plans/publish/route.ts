import { NextRequest, NextResponse } from 'next/server'
import { currentUser } from '@clerk/nextjs/server'
import { getSupabasePublic } from '@/lib/supabase'

export async function POST(req: NextRequest) {
  const user = await currentUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const { analysisId, title, summary, category, tags } = await req.json()
  if (!analysisId || !title || !summary || !category) return NextResponse.json({ error: 'Missing fields' }, { status: 400 })
  const supabase = getSupabasePublic()
  const { data: analysis } = await supabase.from('analysis').select('markdown_output').eq('id', analysisId).eq('user_id', user.id).single()
  if (!analysis) return NextResponse.json({ error: 'Analysis not found' }, { status: 404 })
  const baseSlug = title.toLowerCase().replace(/[^a-z0-9\s]/g, '').trim().replace(/\s+/g, '-').slice(0, 60)
  let slug = baseSlug
  let i = 1
  while (true) {
    const { data: existing } = await supabase.from('public_plan').select('plan_id').eq('public_url', slug).single()
    if (!existing) break
    slug = `${baseSlug}-${i++}`
  }
  const { error } = await supabase.from('public_plan').insert({ title, category, summary, markdown_output: analysis.markdown_output, created_by: user.id, public_url: slug, tags: Array.isArray(tags) ? tags : [] })
  if (error) return NextResponse.json({ error: 'Failed to publish' }, { status: 500 })
  return NextResponse.json({ success: true, slug, url: `${process.env.NEXT_PUBLIC_APP_URL}/plans/${slug}`, tags: tags || [] })
}
