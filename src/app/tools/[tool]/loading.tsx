export default function Loading() {
  return (
    <div className="container mx-auto px-4 lg:px-8 py-12">
      <div className="min-h-[50vh] flex items-center justify-center">
        <div className="w-full max-w-2xl">
          <div className="mb-6 flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-[#F7A400] to-[#FFCC70]" />
            <div>
              <h2 className="text-lg font-semibold">Loading tool…</h2>
              <p className="text-sm text-muted-foreground">Fetching configuration and preparing your workspace.</p>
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
    </div>
  )
}
