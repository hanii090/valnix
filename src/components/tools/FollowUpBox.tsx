"use client"

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'

interface Props {
  onAsk: (question: string) => Promise<string>
}

export function FollowUpBox({ onAsk }: Props) {
  const [q, setQ] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const submit = async () => {
    if (!q.trim()) return
    setLoading(true)
    setError(null)
    try {
      await onAsk(q.trim())
      setQ('')
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to ask follow-up')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-3 p-4 rounded-xl border border-border bg-card/50">
      <label className="text-sm font-medium text-foreground">Follow-up question</label>
      <Textarea
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Ask a follow-up about the generated plan, e.g. ‘Can you expand the go-to-market?’"
        className="min-h-24"
      />
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs text-muted-foreground">Tip: Be specific to get more actionable answers.</p>
        <Button onClick={submit} disabled={loading || !q.trim()}>
          {loading ? 'Asking…' : 'Ask follow-up'}
        </Button>
      </div>
      {error && <span className="text-sm text-red-500">{error}</span>}
    </div>
  )
}
