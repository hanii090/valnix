"use client"

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { Clock, ExternalLink, FileText, Search, Users, Presentation, Lightbulb, Scale } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

type Item = {
  id: string
  tool: string
  title: string
  input: string
  output: string
  createdAt: number
}

const TOOL_META: Record<string, { label: string; icon: React.ElementType; href: (id: string) => string }> = {
  'business-plan': { label: 'Business Plan', icon: FileText, href: (id) => `/tools/business-plan?open=${id}` },
  'competitor-analysis': { label: 'Competitor Analysis', icon: Users, href: (id) => `/tools/competitor-analysis?open=${id}` },
  'market-validation': { label: 'Market Validation', icon: Search, href: (id) => `/tools/market-validation?open=${id}` },
  'pitch-generator': { label: 'Pitch Generator', icon: Presentation, href: (id) => `/tools/pitch-generator?open=${id}` },
  'pitch-deck-builder': { label: 'Pitch Deck', icon: Presentation, href: (id) => `/tools/pitch-deck-builder?open=${id}` },
  'idea-refiner': { label: 'Idea Refiner', icon: Lightbulb, href: (id) => `/tools/idea-refiner?open=${id}` },
  'plan-comparator': { label: 'Plan Comparator', icon: Scale, href: (id) => `/tools/plan-comparator?open=${id}` },
}

const KEYS = Object.keys(TOOL_META).map((k) => `valnix:history:${k}`)

export function RecentActivityList({ className }: { className?: string }) {
  const [items, setItems] = useState<Item[]>([])

  useEffect(() => {
    if (typeof window === 'undefined') return
    try {
      const all: Item[] = []
      for (const key of KEYS) {
        const raw = localStorage.getItem(key)
        if (!raw) continue
        const arr = JSON.parse(raw) as Item[]
        all.push(...arr)
      }
      all.sort((a, b) => b.createdAt - a.createdAt)
      setItems(all)
    } catch {
      // ignore
    }
  }, [])

  if (items.length === 0) {
    return <p className="text-sm text-muted-foreground">No recent activity yet. Generate content using any tool to see it here.</p>
  }

  return (
    <ul className={cn('divide-y divide-border/60', className)}>
      {items.map((it) => {
        const meta = TOOL_META[it.tool] || { label: it.tool, icon: FileText, href: (id: string) => `/tools/${it.tool}?open=${id}` }
        const Icon: React.ElementType = meta.icon
        return (
          <li key={`${it.tool}-${it.id}`} className="flex items-start gap-3 py-3">
            <div className="w-10 h-10 rounded-xl bg-muted/40 flex items-center justify-center text-foreground/80">
              <Icon className="w-5 h-5" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{it.title || 'Untitled'}</p>
              <p className="text-xs text-muted-foreground truncate">{it.input}</p>
              <div className="flex items-center gap-1 mt-1 text-[10px] text-muted-foreground">
                <Clock className="w-3 h-3" />
                <span>{new Date(it.createdAt).toLocaleString()}</span>
                <span>• {meta.label}</span>
              </div>
            </div>
            <Button asChild variant="ghost" size="sm" className="gap-1">
              <Link href={meta.href(it.id)}>
                Open
                <ExternalLink className="w-3 h-3" />
              </Link>
            </Button>
          </li>
        )
      })}
    </ul>
  )
}
