import { NextRequest, NextResponse } from 'next/server'
import { currentUser } from '@clerk/nextjs/server'
import { getSupabasePublic } from '@/lib/supabase'

export async function POST(req: NextRequest) {
  try {
    const user = await currentUser()
    
    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const body = await req.json()
    const { analysisId, title, summary, category } = body

    if (!analysisId || !title || !summary || !category) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    // Get the analysis
  const supabase = getSupabasePublic()
  const { data: analysis, error: analysisError } = await supabase
      .from('analysis')
      .select('markdown_output')
      .eq('id', analysisId)
      .eq('user_id', user.id)
      .single()

    if (analysisError || !analysis) {
      return NextResponse.json(
        { error: 'Analysis not found' },
        { status: 404 }
      )
    }

    // Generate unique URL slug
    const baseSlug = title.toLowerCase()
      .replace(/[^a-z0-9\s]/g, '')
      .replace(/\s+/g, '-')
      .substring(0, 50)
    
    let publicUrl = baseSlug
    let counter = 1

    // Check if URL already exists and generate unique one
    while (true) {
  const { data: existing } = await supabase
        .from('public_plan')
        .select('plan_id')
        .eq('public_url', publicUrl)
        .single()

      if (!existing) break
      
      publicUrl = `${baseSlug}-${counter}`
      counter++
    }

    // Create public plan
  const { data: publicPlan, error: createError } = await supabase
      .from('public_plan')
      .insert({
        title,
        category,
        summary,
        markdown_output: analysis.markdown_output,
        created_by: user.id,
        public_url: publicUrl
      })
      .select()
      .single()

    if (createError) {
      console.error('Error creating public plan:', createError)
      return NextResponse.json(
        { error: 'Failed to publish plan' },
        { status: 500 }
      )
    }

    return NextResponse.json({
      success: true,
      publicPlan,
      url: `${process.env.NEXT_PUBLIC_APP_URL}/plans/${publicUrl}`
    })

  } catch (error) {
    console.error('Publish plan error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const category = searchParams.get('category')
    const q = searchParams.get('q')?.trim().toLowerCase() || ''
    const tags = (searchParams.get('tags') || '')
      .split(',')
      .map(t => t.trim().toLowerCase())
      .filter(Boolean)
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '12')
    const offset = (page - 1) * limit
    const mine = searchParams.get('mine') === 'true'

  const supabase = getSupabasePublic()
  let query = supabase
      .from('public_plan')
      .select('plan_id, title, category, summary, created_at, public_url, tags')
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1)

    if (mine) {
      const user = await currentUser()
      if (!user) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
      }
      query = query.eq('created_by', user.id)
    }

    if (category && category !== 'all') {
      query = query.eq('category', category)
    }
    if (tags.length > 0) {
      // Supabase contains filter on tags array
      for (const tag of tags) {
        query = query.contains('tags', [tag])
      }
    }

    const { data: plans, error } = await query

    if (error) {
      console.error('Error fetching public plans:', error)
      return NextResponse.json(
        { error: 'Failed to fetch plans' },
        { status: 500 }
      )
    }

    let filtered = plans || []
    if (q) {
      filtered = filtered.filter(p =>
        p.title.toLowerCase().includes(q) ||
        (p.summary?.toLowerCase().includes(q))
      )
    }

    return NextResponse.json({
      plans: filtered,
      pagination: {
        page,
        limit,
        hasMore: filtered.length === limit
      }
    })

  } catch (error) {
    console.error('Get plans error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
