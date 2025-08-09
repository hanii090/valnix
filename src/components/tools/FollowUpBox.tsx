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
    <div className="space-y-3">
      <Textarea
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Ask a follow-up question..."
      />
      <div className="flex items-center gap-3">
        <Button onClick={submit} disabled={loading || !q.trim()}>
          {loading ? 'Asking…' : 'Ask follow-up'}
        </Button>
        {error && <span className="text-sm text-red-500">{error}</span>}
      </div>
    </div>
  )
}
