import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { History, BarChart3, FileText, Presentation, Lightbulb, Search, Scale } from 'lucide-react'

export default function ToolsIndexPage() {
  const cards = [
    { href: '/tools/competitor-analysis', title: 'Competitor Analysis', desc: 'AI-powered competitive intelligence.', icon: BarChart3 },
    { href: '/tools/market-validation', title: 'Market Validation', desc: 'Validate problem, segments, and gaps.', icon: Search },
    { href: '/tools/business-plan', title: 'Business Plan', desc: 'Generate a full business plan in minutes.', icon: FileText },
    { href: '/tools/idea-refiner', title: 'Idea Refiner', desc: 'Polish and expand your startup idea.', icon: Lightbulb },
    { href: '/tools/pitch-generator', title: 'Pitch Generator', desc: 'Auto-generate a clear investor pitch.', icon: Presentation },
    { href: '/tools/pitch-deck-builder', title: 'Pitch Deck Builder', desc: 'Draft slides for your startup deck.', icon: Presentation },
    { href: '/tools/plan-comparator', title: 'Plan Comparator', desc: 'Compare multiple plans or strategies.', icon: Scale },
  ]

  return (
    <div className="container mx-auto px-4 lg:px-8 py-12 space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Tools</h1>
          <p className="text-sm text-muted-foreground">Pick a tool to start generating, or view your recent activity.</p>
        </div>
        <Button variant="outline" asChild>
          <Link href="/tools/recent" className="inline-flex items-center gap-2">
            <History className="w-4 h-4" />
            Recent Activity
          </Link>
        </Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {cards.map(({ href, title, desc, icon: Icon }) => (
          <Link key={href} href={href} className="group">
            <Card className="p-5 h-full transition-colors hover:border-brand/50">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-brand/10 text-brand flex items-center justify-center">
                  <Icon className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <h3 className="font-medium truncate group-hover:text-foreground">{title}</h3>
                  <p className="text-sm text-muted-foreground truncate">{desc}</p>
                </div>
              </div>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  )
}
