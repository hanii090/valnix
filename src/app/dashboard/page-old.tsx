import { currentUser } from '@clerk/nextjs/server'
import { redirect } from 'next/navigation'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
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
    description: 'Build slide-by-slide pitch deck content',
    icon: Users,
    href: '/tools/pitch-deck-builder'
  },
  {
    id: 'market-validation',
    name: 'Market Validation',
    description: 'Validate your market opportunity and assumptions',
    icon: TrendingUp,
    href: '/tools/market-validation'
  },
  {
    id: 'plan-comparator',
    name: 'Plan Comparator',
    description: 'Compare different business strategies and approaches',
    icon: Brain,
    href: '/tools/plan-comparator'
  }
]

export default async function DashboardPage() {
  const user = await currentUser()

  if (!user) {
    redirect('/auth/sign-in')
  }

  return (
    <>
      <Navbar />
      <main className="pt-16 min-h-screen bg-background">
        <div className="container mx-auto px-4 lg:px-8 py-12">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-4xl font-bold text-foreground mb-2">
              Welcome back, {user.firstName}!
            </h1>
            <p className="text-muted-foreground">
              Choose an AI tool to start building your business plan.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
            {/* Main Content */}
            <div className="lg:col-span-3">
              {/* AI Tools Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                {tools.map((tool) => {
                  const Icon = tool.icon
                  return (
                    <Card key={tool.id} className="p-6 hover:shadow-lg transition-shadow">
                      <div className="space-y-4">
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-blue-100 rounded-lg">
                            <Icon size={24} className="text-blue-600" />
                          </div>
                          <h3 className="text-lg font-semibold">{tool.name}</h3>
                        </div>
                        
                        <p className="text-muted-foreground text-sm">
                          {tool.description}
                        </p>
                        
                        <Link href={tool.href}>
                          <Button className="w-full">
                            Start Analysis
                          </Button>
                        </Link>
                      </div>
                    </Card>
                  )
                })}
              </div>

              {/* Quick Actions */}
              <Card className="p-6">
                <h3 className="text-lg font-semibold mb-4">Quick Actions</h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <Link href="/plan-gallery">
                    <Button variant="outline" className="w-full">
                      Browse Plan Gallery
                    </Button>
                  </Link>
                  
                  <Link href="/billing">
                    <Button variant="outline" className="w-full">
                      Billing & Usage
                    </Button>
                  </Link>
                  
                  <Link href="/account">
                    <Button variant="outline" className="w-full">
                      Account Settings
                    </Button>
                  </Link>
                </div>
              </Card>
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Usage Tracker */}
              <UsageTracker onUpgradeClick={() => window.location.href = '/billing'} />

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
                <ul className="space-y-2 text-xs text-gray-600">
                  <li>• Be specific with your business idea descriptions</li>
                  <li>• Use follow-up questions to dive deeper</li>
                  <li>• Export your analyses to PDF for sharing</li>
                  <li>• Publish great plans to the gallery</li>
                </ul>
              </Card>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  )
}
