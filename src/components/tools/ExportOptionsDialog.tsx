"use client"

import { useEffect, useState } from 'react'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'

export type ExportFormat = 'pdf' | 'docx'

export function ExportOptionsDialog({
  open,
  onOpenChange,
  onConfirm,
  planTier,
  defaultFormat = 'pdf',
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  onConfirm: (opts: { filename: string; company?: string; format: ExportFormat }) => void
  planTier: 'Free' | 'Starter' | 'Pro'
  defaultFormat?: ExportFormat
}) {
  const [filename, setFilename] = useState('export')
  const [company, setCompany] = useState('')
  const [format, setFormat] = useState<ExportFormat>(defaultFormat)
  useEffect(() => {
    setFormat(defaultFormat)
  }, [defaultFormat])

  const isFree = planTier === 'Free'

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Export Options</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div>
            <label className="text-sm font-medium">Filename</label>
            <input
              className="mt-1 w-full px-3 py-2 border rounded-md bg-background"
              value={filename}
              onChange={(e) => setFilename(e.target.value)}
              placeholder="analysis-report"
            />
          </div>

          <div>
            <label className="text-sm font-medium">Company (optional)</label>
            <input
              className="mt-1 w-full px-3 py-2 border rounded-md bg-background"
              value={company}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setCompany(e.target.value)}
              placeholder="Acme Inc."
            />
          </div>

          <div>
            <label className="text-sm font-medium">Format</label>
            <div className="mt-2 flex gap-2">
              <Button type="button" variant={format === 'pdf' ? 'default' : 'outline'} onClick={() => setFormat('pdf')}>PDF</Button>
              <Button type="button" variant={format === 'docx' ? 'default' : 'outline'} onClick={() => setFormat('docx')}>DOCX</Button>
            </div>
          </div>

          {isFree && (
            <p className="text-xs text-muted-foreground">Note: Free tier exports include a subtle watermark. Upgrade to remove it.</p>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={() => onConfirm({ filename, ...(company ? { company } : {}), format })}>Export</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
