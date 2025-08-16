"use client"

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Copy, Check, Download, WrapText, FileText } from 'lucide-react'
import { ExportOptionsDialog, type ExportFormat } from '@/components/tools/ExportOptionsDialog'
import { exportToPDF, downloadPDF } from '@/lib/pdf-export'
import { exportToWord, downloadWordFile } from '@/lib/word-export'
import { getExportOptionsForPlan, normalizePlanTier } from '@/lib/export-branding'
import { useUser } from '@clerk/nextjs'

interface DocumentToolbarProps {
  title: string
  content: string
  filename?: string
  onWrapToggle?: (wrap: boolean) => void
  className?: string
}

export function DocumentToolbar({ title, content, filename, onWrapToggle, className = '' }: DocumentToolbarProps) {
  const [copied, setCopied] = useState(false)
  const [wrap, setWrap] = useState(true)
  const [exportOpen, setExportOpen] = useState(false)
  const { user } = useUser()

  const doCopy = () => {
    if (!content) return
    navigator.clipboard.writeText(content)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const doExport = async ({ filename: fname, company, format }: { filename: string; company?: string; format: ExportFormat }) => {
    if (!content) return
    const planTier = normalizePlanTier(user?.publicMetadata?.plan)
    const branding = getExportOptionsForPlan(planTier)
    const safeName = fname || filename || `${title.replace(/\s+/g, '-').toLowerCase()}`
    if (format === 'pdf') {
      const bytes = await exportToPDF({
        title,
        content,
        subject: `${title} Report`,
        ...(company ? { companyName: company } : {}),
        includeBranding: branding.pdf.includeBranding,
        watermark: branding.pdf.watermark,
        ...(branding.pdf.watermarkText ? { watermarkText: branding.pdf.watermarkText } : {}),
      })
      downloadPDF(bytes, safeName.endsWith('.pdf') ? safeName : `${safeName}.pdf`)
    } else {
      const blob = await exportToWord({
        title,
        content,
        subject: `${title} Report`,
        includeBranding: branding.word.includeBranding,
      })
      downloadWordFile(blob, safeName.endsWith('.docx') ? safeName : `${safeName}.docx`)
    }
    setExportOpen(false)
  }

  const toggleWrap = () => {
    const next = !wrap
    setWrap(next)
    onWrapToggle?.(next)
  }

  return (
    <div className={`flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border bg-card/60 p-2 ${className}`}>
      <div className="flex items-center gap-2">
        <Button variant="outline" size="sm" onClick={doCopy}>
          {copied ? <Check className="w-4 h-4 mr-2" /> : <Copy className="w-4 h-4 mr-2" />}
          {copied ? 'Copied' : 'Copy'}
        </Button>
        <Button variant="outline" size="sm" onClick={() => setExportOpen(true)}>
          <Download className="w-4 h-4 mr-2" />
          Export
        </Button>
        <Button variant="outline" size="sm" onClick={toggleWrap}>
          <WrapText className="w-4 h-4 mr-2" />
          {wrap ? 'No Wrap' : 'Wrap'}
        </Button>
      </div>
      <div className="hidden md:flex items-center gap-2 text-xs text-muted-foreground">
        <FileText className="w-4 h-4" />
        <span>{title}</span>
      </div>
      <ExportOptionsDialog
        open={exportOpen}
        onOpenChange={setExportOpen}
        onConfirm={(opts) => doExport(opts)}
        planTier={(user?.publicMetadata?.plan as 'Free' | 'Starter' | 'Pro') || 'Free'}
        defaultFormat="pdf"
      />
    </div>
  )
}
