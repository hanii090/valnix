import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ArrowLeft, Eye, Trash2, Flag } from 'lucide-react'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'
import { requireAdmin } from '@/lib/admin'

async function getPublicPlans() {
  const { data: plans, error } = await supabase
    .from('public_plan')
    .select(`
      plan_id,
      title,
      category,
      summary,
      created_by,
      public_url,
      created_at
    `)
    .order('created_at', { ascending: false })
    .limit(50)

  if (error) {
    console.error('Error fetching public plans:', error)
    return []
  }

  return plans || []
}

async function getPlanStats() {
  const { data: stats, error } = await supabase
    .from('public_plan')
    .select('category')

  if (error) {
    console.error('Error fetching plan stats:', error)
    return { total: 0, byCategory: {} }
  }

  const byCategory = stats?.reduce((acc, plan) => {
    acc[plan.category] = (acc[plan.category] || 0) + 1
    return acc
  }, {} as Record<string, number>) || {}

  return {
    total: stats?.length || 0,
    byCategory
  }
}

export default async function AdminPlansPage() {
  const user = await requireAdmin()

  const plans = await getPublicPlans()
  const stats = await getPlanStats()

  return (
    <>
      <Navbar />
      <main className="pt-16 min-h-screen bg-background">
        <div className="container mx-auto px-4 lg:px-8 py-12">
          {/* Header */}
          <div className="mb-8">
            <Link href="/admin" className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground mb-4">
              <ArrowLeft size={16} />
              Back to Admin Dashboard
            </Link>
            <h1 className="text-4xl font-bold text-foreground mb-2">
              Content Moderation
            </h1>
            <p className="text-muted-foreground">
              Review and moderate public business plans.
            </p>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-6 gap-4 mb-8">
            <Card className="p-4">
              <p className="text-sm text-muted-foreground">Total Plans</p>
              <p className="text-2xl font-bold">{stats.total}</p>
            </Card>
            {Object.entries(stats.byCategory).slice(0, 5).map(([category, count]) => (
              <Card key={category} className="p-4">
                <p className="text-sm text-muted-foreground">{category}</p>
                <p className="text-2xl font-bold">{count}</p>
              </Card>
            ))}
          </div>

          {/* Plans Table */}
          <Card>
            <div className="p-6">
              <h3 className="text-lg font-semibold mb-4">Recent Public Plans</h3>
              
              {plans.length === 0 ? (
                <p className="text-muted-foreground">No public plans found.</p>
              ) : (
                <div className="space-y-4">
                  {plans.map((plan) => (
                    <div key={plan.plan_id} className="flex items-start justify-between p-4 border rounded-lg">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <h4 className="font-medium">{plan.title}</h4>
                          <Badge variant="outline">{plan.category}</Badge>
                        </div>
                        
                        <p className="text-sm text-muted-foreground mb-2">
                          {plan.summary}
                        </p>
                        
                        <div className="flex items-center gap-4 text-xs text-muted-foreground">
                          <span>By: {plan.created_by.slice(0, 8)}...</span>
                          <span>Published: {new Date(plan.created_at).toLocaleDateString()}</span>
                          <span>URL: /{plan.public_url}</span>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-2 ml-4">
                        <Link href={`/plans/${plan.public_url}`} target="_blank">
                          <Button variant="outline" size="sm">
                            <Eye size={16} />
                          </Button>
                        </Link>
                        
                        <Button variant="outline" size="sm">
                          <Flag size={16} />
                        </Button>
                        
                        <Button variant="outline" size="sm" className="text-red-600 hover:text-red-700">
                          <Trash2 size={16} />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </Card>
        </div>
      </main>
      <Footer />
    </>
  )
}
