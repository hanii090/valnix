"use client";
import { useState } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'

interface PublishPlanDialogProps {
  open: boolean
  onOpenChange: (v: boolean) => void
  analysisId: string | null
  defaultTitle?: string
  onPublished?: (slug: string, url: string) => void
}

const CATEGORIES = ['Technology','Healthcare','Finance','Education','E-commerce','SaaS','Other']

export function PublishPlanDialog({ open, onOpenChange, analysisId, defaultTitle, onPublished }: PublishPlanDialogProps) {
  const [title, setTitle] = useState(defaultTitle || '')
  const [summary, setSummary] = useState('')
  const [category, setCategory] = useState('Technology')
  const [tags, setTags] = useState<string[]>([])
  const [tagInput, setTagInput] = useState('')
  const [loading, setLoading] = useState(false)
  const canSubmit = !!analysisId && title.trim().length > 3 && summary.trim().length > 10

  const addTag = () => {
    const v = tagInput.trim().toLowerCase()
    if (!v || tags.includes(v) || tags.length >= 6) return
    setTags([...tags, v])
    setTagInput('')
  }

  const removeTag = (t: string) => setTags(tags.filter(x => x !== t))

  const publish = async () => {
    if (!canSubmit) return
    setLoading(true)
    try {
      const res = await fetch('/api/plans/publish', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ analysisId, title, summary, category, tags })
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to publish')
      onOpenChange(false)
      onPublished?.(data.slug, data.url)
    } catch (e) {
      console.error(e)
    } finally { setLoading(false) }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Publish to Gallery</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <Input value={title} onChange={e=>setTitle(e.target.value)} placeholder="Plan title" />
          <Textarea value={summary} onChange={e=>setSummary(e.target.value)} placeholder="Short summary (shown in gallery)" className="min-h-[110px]" />
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map(c => (
              <Button key={c} size="sm" variant={c===category? 'default':'outline'} onClick={()=>setCategory(c)}>{c}</Button>
            ))}
          </div>
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Input value={tagInput} onChange={e=>setTagInput(e.target.value)} placeholder="Add tag" onKeyDown={e=>{ if(e.key==='Enter'){e.preventDefault();addTag()} }} />
              <Button type="button" variant="outline" size="sm" onClick={addTag}>Add</Button>
            </div>
            <div className="flex flex-wrap gap-2">
              {tags.map(t => (
                <Badge key={t} variant="secondary" className="cursor-pointer" onClick={()=>removeTag(t)}>{t}</Badge>
              ))}
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={()=>onOpenChange(false)}>Cancel</Button>
          <Button disabled={!canSubmit || loading} onClick={publish} className="bg-gradient-to-r from-brand to-brand-light">{loading? 'Publishing...':'Publish'}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
