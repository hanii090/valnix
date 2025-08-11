import { Card } from '@/components/ui/card'
import { History } from 'lucide-react'
import { RecentActivityList } from '@/components/tools/RecentActivityList'

export default function ToolsRecentPage() {
  return (
    <div className="container mx-auto px-4 lg:px-8 py-10">
      <div className="mb-6 flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-brand/10 text-brand flex items-center justify-center">
          <History className="w-5 h-5" />
        </div>
        <div>
          <h1 className="text-2xl font-semibold">Recent Activity</h1>
          <p className="text-sm text-muted-foreground">Your latest AI generations across tools</p>
        </div>
      </div>

      <Card className="p-4 bg-card/60 border-border/60">
        <RecentActivityList />
      </Card>
    </div>
  )
}
