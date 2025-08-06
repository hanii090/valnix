'use client'

import { UsageTracker } from '@/components/dashboard/UsageTracker'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Brain, FileText, TrendingUp, Users, BarChart3, Lightbulb } from 'lucide-react'
import Link from 'next/link'

const tools = [
  {
    id: 'competitor-analysis',
    name: 'Competitor Analysis',
    description: 'Analyze your competition and identify market opportunities',
    icon: BarChart3,
    href: '/tools/competitor-analysis'
  },
  {
    id: 'idea-refiner',
    name: 'Idea Refiner',
    description: 'Refine and improve your business concept',
    icon: Lightbulb,
    href: '/tools/idea-refiner'
  },
  {
    id: 'pitch-generator',
    name: 'Pitch Generator',
    description: 'Create compelling investor pitches',
    icon: FileText,
    href: '/tools/pitch-generator'
  },
  {
    id: 'pitch-deck-builder',
    name: 'Pitch Deck Builder',
    description: 'Build comprehensive pitch decks',
    icon: FileText,
    href: '/tools/pitch-deck-builder'
  },
  {
    id: 'market-validation',
    name: 'Market Validation',
    description: 'Validate your business idea with market research',
    icon: TrendingUp,
    href: '/tools/market-validation'
  },
  {
    id: 'plan-comparator',
    name: 'Plan Comparator',
    description: 'Compare different business plan approaches',
    icon: Users,
    href: '/tools/plan-comparator'
  }
]

export function DashboardClient() {
  const handleUpgradeClick = () => {
    window.location.href = '/billing'
  }

  return (
    <div className="container mx-auto px-4 lg:px-8 py-12">
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Main Content */}
        <div className="lg:col-span-3">
          {/* Welcome Section */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold mb-2">Welcome to Valnix</h1>
            <p className="text-gray-600">
              Your AI-powered business planning toolkit. Select a tool below to get started.
            </p>
          </div>

          {/* Tools Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {tools.map((tool) => {
              const IconComponent = tool.icon
              return (
                <Card key={tool.id} className="p-6 hover:shadow-lg transition-shadow">
                  <div className="flex items-start space-x-4">
                    <div className="p-2 bg-blue-100 rounded-lg">
                      <IconComponent className="h-6 w-6 text-blue-600" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold text-lg mb-2">{tool.name}</h3>
                      <p className="text-gray-600 text-sm mb-4">{tool.description}</p>
                      <Link href={tool.href}>
                        <Button size="sm" variant="outline">
                          Open Tool
                        </Button>
                      </Link>
                    </div>
                  </div>
                </Card>
              )
            })}
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Usage Tracker */}
          <UsageTracker onUpgradeClick={handleUpgradeClick} />

          {/* Recent Activity */}
          <Card className="p-4">
            <h3 className="font-medium text-sm mb-3">Recent Activity</h3>
            <div className="space-y-2 text-sm text-gray-600">
              <p>Welcome to Valnix! Start your first analysis above.</p>
            </div>
          </Card>

          {/* Tips */}
          <Card className="p-4">
            <h3 className="font-medium text-sm mb-3">💡 Tips</h3>
            <div className="space-y-2 text-sm text-gray-600">
              <p>• Start with market validation to understand your audience</p>
              <p>• Use competitor analysis to find market gaps</p>
              <p>• Generate multiple pitch versions to find the best approach</p>
            </div>
          </Card>
        </div>
      </div>
    </div>
  )
}
