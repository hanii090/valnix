"use client"
import { ReactNode } from 'react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Download, Copy, FileText, Share2 } from 'lucide-react'

interface GeneratedContentPanelProps {
  title?: string
  children: ReactNode
  raw?: string
  onExportPdf?: () => void
  onExportDocx?: () => void
  onShare?: () => void
}

export function GeneratedContentPanel({ title = 'Generated Insights', children, raw = '', onExportPdf, onExportDocx, onShare }: GeneratedContentPanelProps) {
  const copy = async () => {
    try { await navigator.clipboard.writeText(raw) } catch { /* ignore */ }
  }
  return (
    <Card className="p-6 space-y-5 bg-gradient-to-br from-background to-muted/30 border-muted/30">
      <div className="flex flex-wrap gap-4 items-start justify-between">
        <div>
          <h2 className="text-lg font-semibold tracking-tight mb-1">{title}</h2>
          <p className="text-xs text-muted-foreground">Refine, export or share these AI-generated recommendations.</p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <Button size="sm" variant="outline" onClick={copy}><Copy className="w-4 h-4 mr-1"/>Copy</Button>
          {onExportPdf && <Button size="sm" variant="outline" onClick={onExportPdf}><Download className="w-4 h-4 mr-1"/>PDF</Button>}
          {onExportDocx && <Button size="sm" variant="outline" onClick={onExportDocx}><FileText className="w-4 h-4 mr-1"/>Docx</Button>}
          {onShare && <Button size="sm" variant="outline" onClick={onShare}><Share2 className="w-4 h-4 mr-1"/>Share</Button>}
        </div>
      </div>
      <div className="prose prose-invert max-w-none text-sm leading-relaxed">
        {children}
      </div>
    </Card>
  )
}
