"use client"

import { HistoryItem, useToolHistory } from '@/lib/hooks/useHistory'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Clock, Trash2, History } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useMemo } from 'react'
import Link from 'next/link'

export function RecentPanel({
  tool,
  onSelect,
  className
}: {
  tool: string
  onSelect: (item: HistoryItem) => void
  className?: string
}) {
  const { items, remove, clear } = useToolHistory(tool)

  const formatted = useMemo(() =>
    items.map(i => ({
      ...i,
      when: new Date(i.createdAt).toLocaleString()
    })), [items])

  return (
    <Card className={cn("p-5 bg-card/60 border-border/60", className)}>
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <History className="w-4 h-4 text-brand" />
          <h4 className="text-sm font-semibold">Recent generations</h4>
        </div>
        {items.length > 0 && (
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={clear} className="text-xs text-muted-foreground hover:text-foreground">Clear all</Button>
            <Button asChild variant="ghost" size="sm" className="text-xs">
              <Link href="/tools/recent">View all</Link>
            </Button>
          </div>
        )}
      </div>

      {items.length === 0 ? (
        <p className="text-xs text-muted-foreground">No history yet. Generate something to see it here.</p>
      ) : (
        <ul className="space-y-2 max-h-[320px] overflow-auto pr-1">
          {formatted.map(item => (
            <li key={item.id} className="group flex items-start gap-3 rounded-lg border border-border/60 p-3 hover:bg-muted/40 transition-colors">
              <button onClick={() => onSelect(item)} className="text-left flex-1 min-w-0">
                <p className="truncate text-sm font-medium">{item.title || 'Untitled'}</p>
                <p className="truncate text-xs text-muted-foreground">{item.input}</p>
                <div className="flex items-center gap-1 mt-1 text-[10px] text-muted-foreground">
                  <Clock className="w-3 h-3" />
                  <span>{item.when}</span>
                </div>
              </button>
              <Button variant="ghost" size="icon" aria-label="Delete" onClick={() => remove(item.id)} className="opacity-0 group-hover:opacity-100 transition-opacity">
                <Trash2 className="w-4 h-4" />
              </Button>
            </li>
          ))}
        </ul>
      )}
    </Card>
  )
}
