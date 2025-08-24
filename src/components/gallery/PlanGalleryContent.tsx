'use client'

import { useEffect, useState, useCallback } from 'react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Eye, Download, Filter, Sparkles, Rocket, Target, Award, TrendingUp, Users, Globe, Loader2, AlertCircle } from 'lucide-react'
import { supabase } from '@/lib/supabase'

interface Plan {
  plan_id: string
  title: string
  category: string
  summary: string
  tags: string[]
  public_url: string
  created_at: string
  created_by: string
}

interface PlanGalleryContentProps {
  initialPlans?: Plan[]
}

export function PlanGalleryContent({ initialPlans = [] }: PlanGalleryContentProps) {
  const [plans, setPlans] = useState<Plan[]>(initialPlans)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [selectedCategory, setSelectedCategory] = useState<string>('all')
  const [searchQuery, setSearchQuery] = useState('')

  const categories = [
    { id: 'all', name: 'All Categories', icon: Globe },
    { id: 'technology', name: 'Technology', icon: TrendingUp },
    { id: 'ecommerce', name: 'E-commerce', icon: Users },
    { id: 'healthcare', name: 'Healthcare', icon: Award },
    { id: 'fintech', name: 'Fintech', icon: TrendingUp },
    { id: 'education', name: 'Education', icon: Users },
    { id: 'food-beverage', name: 'Food & Beverage', icon: Award },
    { id: 'retail', name: 'Retail', icon: Users },
    { id: 'manufacturing', name: 'Manufacturing', icon: TrendingUp },
    { id: 'services', name: 'Services', icon: Award },
    { id: 'real-estate', name: 'Real Estate', icon: Users }
  ]

  const fetchPlans = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)

      let query = supabase
        .from('public_plan')
        .select('plan_id, title, category, summary, tags, public_url, created_at, created_by')
        .order('created_at', { ascending: false })

      if (selectedCategory !== 'all') {
        query = query.eq('category', selectedCategory)
      }

      const { data, error: fetchError } = await query

      if (fetchError) {
        throw new Error(fetchError.message)
      }

      setPlans(data || [])
    } catch (err) {
      console.error('Error fetching plans:', err)
      setError(err instanceof Error ? err.message : 'Failed to fetch plans')
    } finally {
      setLoading(false)
    }
  }, [selectedCategory])

  useEffect(() => {
    fetchPlans()
  }, [fetchPlans])

  const filteredPlans = plans.filter(plan => {
    if (searchQuery) {
      const query = searchQuery.toLowerCase()
      return (
        plan.title.toLowerCase().includes(query) ||
        plan.summary.toLowerCase().includes(query) ||
        plan.category.toLowerCase().includes(query) ||
        plan.tags.some(tag => tag.toLowerCase().includes(query))
      )
    }
    return true
  })

  const handleCategoryChange = (categoryId: string) => {
    setSelectedCategory(categoryId)
    setSearchQuery('')
    // Refetch plans when category changes
    if (categoryId !== selectedCategory) {
      setTimeout(() => fetchPlans(), 100)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20">
        <div className="container mx-auto px-4 lg:px-8 py-16">
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 px-6 py-3 mb-6 bg-gradient-to-r from-primary/10 to-primary/5 border border-primary/20 rounded-full text-sm font-medium text-primary backdrop-blur-sm">
              <Sparkles className="w-4 h-4" />
              ✨ Loading Plans
            </div>
            <h1 className="text-5xl font-bold text-foreground mb-6 bg-gradient-to-r from-foreground to-foreground/80 bg-clip-text text-transparent">
              Plan Gallery
            </h1>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto leading-relaxed">
              Loading curated business plans from successful entrepreneurs...
            </p>
          </div>
          
          <div className="flex justify-center">
            <div className="flex items-center gap-3 text-primary">
              <Loader2 className="w-6 h-6 animate-spin" />
              <span>Loading plans...</span>
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20">
        <div className="container mx-auto px-4 lg:px-8 py-16">
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 px-6 py-3 mb-6 bg-gradient-to-r from-red-500/10 to-red-600/5 border border-red-200/20 rounded-full text-sm font-medium text-red-600 backdrop-blur-sm">
              <AlertCircle className="w-4 h-4" />
              ⚠️ Error Loading Plans
            </div>
            <h1 className="text-5xl font-bold text-foreground mb-6 bg-gradient-to-r from-foreground to-foreground/80 bg-clip-text text-transparent">
              Plan Gallery
            </h1>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto leading-relaxed mb-8">
              We encountered an error while loading the plans. Please try again.
            </p>
            
            <Card className="max-w-lg mx-auto p-8 border-red-200 bg-red-50">
              <div className="flex items-center gap-3 mb-4">
                <AlertCircle className="w-6 h-6 text-red-600" />
                <h3 className="font-semibold text-red-800">Error Details</h3>
              </div>
              <p className="text-red-700 mb-4">{error}</p>
              <Button 
                onClick={fetchPlans}
                className="bg-red-600 hover:bg-red-700 text-white"
              >
                Try Again
              </Button>
            </Card>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20">
      <div className="container mx-auto px-4 lg:px-8 py-16">
        {/* Header */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 px-6 py-3 mb-6 bg-gradient-to-r from-primary/10 to-primary/5 border border-primary/20 rounded-full text-sm font-medium text-primary backdrop-blur-sm">
            <Sparkles className="w-4 h-4" />
            ✨ {plans.length > 0 ? `${plans.length} Plans Available` : 'No Plans Yet'}
          </div>
          <h1 className="text-5xl font-bold text-foreground mb-6 bg-gradient-to-r from-foreground to-foreground/80 bg-clip-text text-transparent">
            Plan Gallery
          </h1>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto leading-relaxed">
            {plans.length > 0 
              ? 'Browse curated business plans from successful entrepreneurs. Get inspired and learn from real examples.'
              : 'Be the first to share your business plan! Create and publish your plan to help other entrepreneurs.'
            }
          </p>
        </div>

        {/* Search and Filters */}
        <div className="mb-12 space-y-6">
          {/* Search Bar */}
          <div className="max-w-md mx-auto">
            <div className="relative">
              <input
                type="text"
                placeholder="Search plans..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-border/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary bg-card/50 backdrop-blur-sm"
              />
              <Filter className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground" />
            </div>
          </div>

          {/* Category Filters */}
          <div className="flex flex-wrap gap-3 justify-center">
            {categories.map((category) => {
              const IconComponent = category.icon
              const isActive = selectedCategory === category.id
              return (
                <Badge
                  key={category.id}
                  variant={isActive ? "secondary" : "outline"}
                  className={`cursor-pointer hover:bg-primary/20 transition-colors px-4 py-2 text-sm font-medium ${
                    isActive 
                      ? 'bg-gradient-to-r from-primary/20 to-primary/10 border-primary/30' 
                      : 'hover:border-primary/30'
                  }`}
                  onClick={() => handleCategoryChange(category.id)}
                >
                  <IconComponent className="w-4 h-4 mr-2" />
                  {category.name}
                </Badge>
              )
            })}
          </div>
        </div>

        {/* Plans Grid */}
        {filteredPlans.length > 0 ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-7xl mx-auto">
            {filteredPlans.map((plan) => (
              <Card key={plan.plan_id} className="group p-8 hover:shadow-2xl transition-all duration-500 hover:-translate-y-2 border-0 bg-gradient-to-br from-card/80 to-card/40 backdrop-blur-sm rounded-3xl">
                <div className="space-y-4">
                  {/* Enhanced Header */}
                  <div>
                    <div className="flex items-start justify-between mb-4">
                      <Badge variant="secondary" className="text-sm font-medium bg-gradient-to-r from-primary/20 to-primary/10 border-primary/30">
                        {plan.category}
                      </Badge>
                      <span className="text-xs text-muted-foreground bg-muted/50 px-2 py-1 rounded-lg">
                        {new Date(plan.created_at).toLocaleDateString()}
                      </span>
                    </div>
                    <h3 className="text-xl font-bold mb-3 text-foreground group-hover:text-primary transition-colors duration-300">{plan.title}</h3>
                    <p className="text-muted-foreground leading-relaxed">{plan.summary}</p>
                  </div>

                  {/* Enhanced Tags */}
                  {plan.tags && plan.tags.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {plan.tags.map((tag) => (
                        <Badge key={tag} variant="outline" className="text-xs px-3 py-1 border-muted/50 hover:border-primary/30 transition-colors">
                          {tag}
                        </Badge>
                      ))}
                    </div>
                  )}

                  {/* Enhanced Actions */}
                  <div className="flex gap-3 pt-4">
                    <Button 
                      variant="outline" 
                      size="lg" 
                      className="flex-1 bg-gradient-to-r from-primary/10 to-primary/5 border-primary/20 hover:border-primary/30 hover:bg-primary/20 transition-all duration-300 group-hover:scale-105"
                      onClick={() => window.open(`/plans/${plan.public_url}`, '_blank')}
                    >
                      <Eye className="w-4 h-4 mr-2" />
                      View Plan
                    </Button>
                    <Button 
                      variant="outline" 
                      size="lg" 
                      className="flex-1 bg-gradient-to-r from-primary/10 to-primary/5 border-primary/20 hover:border-primary/30 hover:bg-primary/20 transition-all duration-300 group-hover:scale-105"
                      onClick={() => window.open(`/plans/${plan.public_url}/export`, '_blank')}
                    >
                      <Download className="w-4 h-4 mr-2" />
                      Export PDF
                    </Button>
                  </div>
                  
                  {/* Decorative Element */}
                  <div className="w-full h-1 bg-gradient-to-r from-primary/20 to-primary/10 rounded-full mt-6 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <div className="text-center py-16">
            <Card className="max-w-lg mx-auto p-8 border-dashed border-2 border-muted/50 bg-muted/10">
              <div className="w-16 h-16 bg-muted/30 rounded-full flex items-center justify-center mx-auto mb-4">
                <Users className="w-8 h-8 text-muted-foreground" />
              </div>
              <h3 className="text-lg font-semibold text-foreground mb-2">No Plans Found</h3>
              <p className="text-muted-foreground mb-6">
                {searchQuery 
                  ? `No plans match your search for "${searchQuery}"`
                  : selectedCategory !== 'all'
                  ? `No plans found in the "${selectedCategory}" category`
                  : 'No plans have been published yet.'
                }
              </p>
              {searchQuery && (
                <Button 
                  variant="outline" 
                  onClick={() => setSearchQuery('')}
                  className="mr-2"
                >
                  Clear Search
                </Button>
              )}
              <Button 
                onClick={() => window.location.href = '/tools'}
                className="bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70 text-white border-0"
              >
                <Rocket className="w-4 h-4 mr-2" />
                Create Your First Plan
              </Button>
            </Card>
          </div>
        )}

        {/* Enhanced Call to Action */}
        <div className="text-center mt-16">
          <Card className="max-w-3xl mx-auto p-10 border-0 bg-gradient-to-r from-primary/10 to-primary/5 backdrop-blur-sm shadow-2xl">
            <div className="w-20 h-20 bg-gradient-to-br from-primary to-primary/80 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-xl">
              <Rocket className="w-10 h-10 text-white" />
            </div>
            <h2 className="text-3xl font-bold mb-4 bg-gradient-to-r from-foreground to-foreground/80 bg-clip-text text-transparent">Ready to Create Your Own Plan?</h2>
            <p className="text-lg text-muted-foreground mb-8 leading-relaxed">
              Use our AI-powered tools to generate a professional business plan tailored to your startup.
            </p>
            <div className="flex gap-4 justify-center">
              <Button 
                size="lg" 
                onClick={() => window.location.href = '/tools'}
                className="bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70 text-white border-0 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
              >
                <Target className="w-5 h-5 mr-2" />
                Start Creating
              </Button>
              <Button 
                variant="outline" 
                size="lg" 
                onClick={() => window.location.href = '/pricing'}
                className="bg-accent/10 backdrop-blur-sm border-accent/20 text-foreground hover:bg-accent/20 hover:border-accent/30 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
              >
                <Award className="w-5 h-5 mr-2" />
                View All Plans
              </Button>
            </div>
          </Card>
        </div>
      </div>
    </div>
  )
}
