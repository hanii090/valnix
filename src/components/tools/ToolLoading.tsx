"use client"
import { Sparkles } from 'lucide-react'

type ToolLoadingProps = {
  title?: string
  message?: string
}

export function ToolLoading({ title = 'Preparing tool…', message = 'Setting things up and loading resources.' }: ToolLoadingProps) {
  return (
    <div className="min-h-[60vh] flex items-center justify-center px-4">
      <div className="w-full max-w-2xl">
        <div className="mb-6 flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-[#F7A400] to-[#FFCC70] flex items-center justify-center">
            <Sparkles className="h-5 w-5 text-black animate-pulse" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-white">{title}</h2>
            <p className="text-sm text-muted-foreground">{message}</p>
          </div>
        </div>

        <div className="space-y-3">
          <div className="h-28 rounded-2xl bg-muted/10 animate-pulse" />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="h-24 rounded-2xl bg-muted/10 animate-pulse" />
            <div className="h-24 rounded-2xl bg-muted/10 animate-pulse" />
            <div className="h-24 rounded-2xl bg-muted/10 animate-pulse" />
          </div>
          <div className="h-40 rounded-2xl bg-muted/10 animate-pulse" />
      <div className="mt-3 rounded-xl border border-border/60 bg-card/60 p-4">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <span className="font-medium text-foreground/80">Thinking</span>
              <span className="inline-flex items-center gap-1">
        <span className="w-1.5 h-1.5 rounded-full bg-brand animate-pulse" />
        <span className="w-1.5 h-1.5 rounded-full bg-brand animate-pulse" />
        <span className="w-1.5 h-1.5 rounded-full bg-brand animate-pulse" />
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
