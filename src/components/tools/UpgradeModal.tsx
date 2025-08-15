"use client";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Check } from 'lucide-react'
import Link from 'next/link'

interface UpgradeModalProps {
  open: boolean
  onOpenChange: (v: boolean) => void
  plan?: string | null
}

const benefitMap: Record<string, string[]> = {
  Free: ['3 daily generations', 'Basic PDF export (watermark)', 'Access to core tools'],
  Starter: ['50 daily generations', 'Branded exports', 'Priority AI models'],
  Pro: ['200 daily generations', 'Advanced exports', 'Fastest AI + priority queue']
}

export function UpgradeModal({ open, onOpenChange, plan }: UpgradeModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="text-xl">Upgrade Your Plan</DialogTitle>
          <DialogDescription>You have reached your daily generation limit{plan ? ` on ${plan}` : ''}. Unlock more capacity and features.</DialogDescription>
        </DialogHeader>
        <div className="space-y-4 text-sm">
          <p className="font-medium">Plan Highlights</p>
          <div className="grid grid-cols-1 gap-3">
            {Object.entries(benefitMap).map(([tier, benefits]) => (
              <div key={tier} className="rounded-lg border p-3 bg-muted/40">
                <div className="font-semibold mb-2 text-primary">{tier}</div>
                <ul className="space-y-1">
                  {benefits.map(b => (
                    <li key={b} className="flex items-start gap-2 text-xs"><Check className="h-3.5 w-3.5 text-green-500 mt-0.5" /> {b}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
        <DialogFooter className="flex gap-2 sm:justify-between w-full">
          <Button variant="outline" onClick={() => onOpenChange(false)}>Close</Button>
          <Button asChild className="bg-gradient-to-r from-brand to-brand-light">
            <Link href="/pricing">View Pricing</Link>
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
