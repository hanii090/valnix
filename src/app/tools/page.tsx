import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { History, BarChart3 } from 'lucide-react'

export default function ToolsIndexPage() {
  return (
    <div className="container mx-auto px-4 lg:px-8 py-12">
      <Card className="p-8 bg-card/60 border-border/60">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h1 className="text-2xl font-semibold">Tools</h1>
            <p className="text-sm text-muted-foreground">Pick a tool to start generating, or view your recent activity.</p>
          </div>
          <div className="flex gap-2">
            <Button asChild>
              <Link href="/tools/competitor-analysis" className="inline-flex items-center gap-2">
                <BarChart3 className="w-4 h-4" />
                Open Competitor Analysis
              </Link>
            </Button>
            <Button variant="outline" asChild>
              <Link href="/tools/recent" className="inline-flex items-center gap-2">
                <History className="w-4 h-4" />
                Recent Activity
              </Link>
            </Button>
          </div>
        </div>
      </Card>
    </div>
  )
}
