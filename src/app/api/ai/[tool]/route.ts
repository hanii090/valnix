import { NextRequest, NextResponse } from 'next/server'
import { currentUser } from '@clerk/nextjs/server'
import { z } from 'zod'
import { getAIResponse, qualitySettings } from '@/lib/ai/getAIResponse'
import { requirePlan } from '@/lib/guards/requirePlan'
import { getPlanFromClaims } from '@/lib/auth/plan-claims'
import { getDailyQuota, normalizePlan } from '@/lib/plan'
import { competitorAnalysisPrompt } from '@/lib/ai/tools/competitorAnalysis'
import { ideaRefinerPrompt } from '@/lib/ai/tools/ideaRefiner'
import { pitchGeneratorPrompt } from '@/lib/ai/tools/pitchGenerator'
import { pitchDeckBuilderPrompt } from '@/lib/ai/tools/pitchDeckBuilder'
import { marketValidationPrompt } from '@/lib/ai/tools/marketValidation'
import { planComparatorPrompt } from '@/lib/ai/tools/planComparator'
import { supabase } from '@/lib/supabase'
import { getRemainingGenerations } from '@/lib/planUsage'
import { ErrorLogger } from '@/lib/errors'

const TOOL_SCHEMAS: Record<string, z.ZodTypeAny> = {
  'competitor-analysis': z.object({ description: z.string().min(10), region: z.string().optional() }),
  'idea-refiner': z.object({ idea: z.string().min(5), persona: z.string().optional(), constraints: z.string().optional() }),
  'pitch-generator': z.object({ idea: z.string().min(5) }),
  'pitch-deck-builder': z.object({ problem: z.string().min(5), market: z.string().min(3), solution: z.string().min(5), traction: z.string().optional(), model: z.string().optional() }),
  'market-validation': z.object({ concept: z.string().min(5), target: z.string().min(3) }),
  'plan-comparator': z.object({ ideaA: z.string().min(5), ideaB: z.string().min(5) })
}

type BuilderMap = {
  'competitor-analysis': (input: { description: string; region?: string }) => { system: string; user: string }
  'idea-refiner': (input: { idea: string; persona?: string; constraints?: string }) => { system: string; user: string }
  'pitch-generator': (input: { idea: string }) => { system: string; user: string }
  'pitch-deck-builder': (input: { problem: string; market: string; solution: string; traction?: string; model?: string }) => { system: string; user: string }
  'market-validation': (input: { concept: string; target: string }) => { system: string; user: string }
  'plan-comparator': (input: { ideaA: string; ideaB: string }) => { system: string; user: string }
}

const PROMPT_BUILDERS: BuilderMap = {
  'competitor-analysis': competitorAnalysisPrompt,
  'idea-refiner': ideaRefinerPrompt,
  'pitch-generator': pitchGeneratorPrompt,
  'pitch-deck-builder': pitchDeckBuilderPrompt,
  'market-validation': marketValidationPrompt,
  'plan-comparator': planComparatorPrompt
}

export async function POST(req: NextRequest, { params }: { params: Promise<{ tool: string }> }) {
  const requestId = crypto.randomUUID()
  const user = await currentUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized', requestId }, { status: 401 })
  const { tool } = await params
  if (!TOOL_SCHEMAS[tool]) return NextResponse.json({ error: 'Unknown tool', requestId }, { status: 400 })
  type ToolKey = keyof BuilderMap
  const toolKey = tool as ToolKey
  const body = await req.json().catch(() => ({}))
  const quality = (body.quality as 'quick' | 'standard' | 'comprehensive' | undefined) || 'standard'
  const parsed = TOOL_SCHEMAS[tool].safeParse(body)
  if (!parsed.success) return NextResponse.json({ error: 'Validation error', details: parsed.error.flatten(), requestId }, { status: 422 })
  if (['high','premium','comprehensive'].includes(quality)) {
    try { await requirePlan('starter') } catch {
      return NextResponse.json({ error: 'PAYWALL', message: 'Upgrade required for premium quality tiers', upgradeUrl: '/pricing', requestId }, { status: 402 })
    }
  }
  const claimPlan = normalizePlan(await getPlanFromClaims())
  const usage = await getRemainingGenerations(user.id)
  const dailyQuota = getDailyQuota(claimPlan)
  if (usage.remaining <= 0) return NextResponse.json({ error: 'Daily limit reached', plan: usage.plan || claimPlan, remaining: 0, dailyQuota, requestId }, { status: 429 })
  // parsed.data already validated against corresponding schema; safe to cast via toolKey mapping
  const builder = (PROMPT_BUILDERS as Record<string, (i: unknown)=>{system:string;user:string}>)[toolKey]
  if (!builder) return NextResponse.json({ error: 'Unknown builder', requestId }, { status: 400 })
  const messages = builder(parsed.data)
  let ai
  try {
    ai = await getAIResponse(messages, qualitySettings(quality))
  } catch (e) {
    ErrorLogger.getInstance().log(e as Error, { userId: user.id, requestId, url: req.nextUrl.pathname, metadata: { tool }})
    return NextResponse.json({ error: 'AI provider error', requestId }, { status: 502 })
  }
  const analysisId = crypto.randomUUID()
  await supabase.from('analysis').insert({ id: analysisId, user_id: user.id, tool_name: tool, inputs: parsed.data, markdown_output: ai.markdown, raw_json: ai.json })
  const today = new Date().toISOString().split('T')[0]
  const { data: usageRow } = await supabase.from('usage').select('count').eq('user_id', user.id).eq('date', today).single()
  if (usageRow) await supabase.from('usage').update({ count: usageRow.count + 1, plan_tier: usage.plan }).eq('user_id', user.id).eq('date', today)
  else await supabase.from('usage').insert({ user_id: user.id, date: today, count: 1, plan_tier: usage.plan })
  return NextResponse.json({ markdown: ai.markdown, json: ai.json, analysisId, requestId })
}
