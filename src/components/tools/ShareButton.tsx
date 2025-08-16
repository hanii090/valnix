"use client"

import { Button } from '@/components/ui/button'
import { Share2 } from 'lucide-react'

export function ShareButton({ title, text }: { title: string; text: string }) {
  const onShare = async () => {
  const url = typeof window !== 'undefined' ? window.location.href : ''
  const shareData: ShareData = url ? { title, text, url } : { title, text }
    try {
      if (navigator.share) {
        await navigator.share(shareData)
      } else {
        await navigator.clipboard.writeText(`${title}\n\n${text}`)
        alert('Link copied to clipboard')
      }
  } catch {
      // no-op
    }
  }
  return (
    <Button variant="outline" size="sm" onClick={onShare} className="flex items-center space-x-2">
      <Share2 className="w-4 h-4" />
      <span>Share</span>
    </Button>
  )
}
