import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { supabase } from '@/lib/supabase'
import { MarkdownRenderer } from '@/components/ui/markdown-renderer'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import Link from 'next/link'

interface Params { slug: string }

async function getPlan(slug: string) {
  const { data, error } = await supabase
    .from('public_plan')
    .select('*')
    .eq('public_url', slug)
    .single()
  if (error || !data) return null
  return data as { plan_id: string; title: string; category: string; summary: string; markdown_output: string; created_at: string; created_by: string; tags?: string[]; public_url: string }
}

export default async function PlanDetailPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params
  const plan = await getPlan(slug)
  if (!plan) notFound()
  const ideaPrefill = encodeURIComponent(plan.summary.slice(0, 260))
  return (
    <main className="min-h-screen bg-background">
      <div className="container mx-auto px-4 lg:px-8 py-12 space-y-10">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="space-y-4">
            <div className="flex items-center gap-3 flex-wrap">
              <Badge variant="secondary">{plan.category}</Badge>
              {plan.tags?.map(t => <Badge key={t} variant="outline" className="text-xs">{t}</Badge>)}
            </div>
            <h1 className="text-4xl font-bold tracking-tight leading-tight max-w-3xl">{plan.title}</h1>
            <p className="text-muted-foreground max-w-2xl">{plan.summary}</p>
            <p className="text-xs text-muted-foreground">Published {new Date(plan.created_at).toLocaleDateString()} · Template ID {plan.plan_id.slice(0,8)}</p>
            <div className="flex gap-3 flex-wrap pt-2">
              <Button asChild size="sm" className="bg-gradient-to-r from-brand to-brand-light">
                <Link href={`/tools/competitor-analysis?idea=${ideaPrefill}`}>Use this template</Link>
              </Button>
              <Button asChild variant="outline" size="sm">
                <Link href="/plans">Back to Gallery</Link>
              </Button>
            </div>
          </div>
        </div>
        <Card className="p-8">
          <MarkdownRenderer content={plan.markdown_output} />
        </Card>
      </div>
    </main>
  )
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params
  const plan = await getPlan(slug)
  if (!plan) {
    return { title: 'Plan Not Found | Valnix' }
  }
  const base = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'
  const url = `${base}/plans/${slug}`
  return {
    title: `${plan.title} | Valnix Plan`,
    description: plan.summary,
    openGraph: {
      title: plan.title,
      description: plan.summary,
      url,
      type: 'article',
      tags: plan.tags,
    },
    twitter: {
      card: 'summary_large_image',
      title: plan.title,
      description: plan.summary
    }
  }
}

export async function generateStaticParams() { return [] }
