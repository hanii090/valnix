"use client"

export function ChatLoading({ label = 'Thinking' }: { label?: string }) {
  return (
    <div
      className="mt-3 rounded-xl border border-border/60 bg-card/60 p-4"
      aria-busy="true"
    >
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <span className="font-medium text-foreground/80">{label}</span>
        <span className="inline-flex items-center gap-1">
          <span className="w-1.5 h-1.5 rounded-full bg-brand animate-pulse-dot" />
          <span className="w-1.5 h-1.5 rounded-full bg-brand animate-pulse-dot [animation-delay:.2s]" />
          <span className="w-1.5 h-1.5 rounded-full bg-brand animate-pulse-dot [animation-delay:.4s]" />
        </span>
      </div>
      <div className="mt-3 h-20 rounded-lg bg-gradient-to-r from-transparent via-muted/50 to-transparent shimmer bg-[length:200%_100%]" />
      <style jsx>{`
        @keyframes shimmer {
          0% { background-position: 200% 0; }
          100% { background-position: -200% 0; }
        }
        @keyframes pulseDot { 0%,100% { opacity:.2 } 50% { opacity:1 } }
        .animate-pulse-dot { animation: pulseDot 1.2s ease-in-out infinite }
        .shimmer { animation: shimmer 1.6s linear infinite }
        @media (prefers-reduced-motion: reduce) {
          .animate-pulse-dot,
          .shimmer {
            animation: none;
          }
        }
      `}</style>
    </div>
  )
}
