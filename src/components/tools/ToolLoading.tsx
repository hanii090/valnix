import { Loader2 } from 'lucide-react'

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
            <Loader2 className="h-5 w-5 text-black animate-spin" />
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
        </div>
      </div>
    </div>
  )
}
