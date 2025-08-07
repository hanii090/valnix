'use client'

import { useState, useEffect, useCallback } from 'react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import Link from 'next/link'
import { useGSAPAnimation } from '@/lib/gsap/animations'

interface PublicPlan {
  plan_id: string
  title: string
  category: string
  summary: string
  created_at: string
  public_url: string
}

interface PlanGalleryProps {
  initialPlans?: PublicPlan[]
  showFilters?: boolean
}

// Pre-built template business plans for inspiration
const FEATURED_TEMPLATES = [
  {
    plan_id: 'template-saas-1',
    title: 'SaaS Marketing Platform',
    category: 'Technology',
    summary: 'AI-powered marketing automation platform for small businesses. Includes customer acquisition strategy, subscription model, and growth projections.',
    created_at: '2024-01-15',
    public_url: '/templates/saas-marketing-platform',
    isTemplate: true,
    featured: true
  },
  {
    plan_id: 'template-ecommerce-1',
    title: 'Sustainable Fashion E-commerce',
    category: 'E-commerce',
    summary: 'Eco-friendly fashion brand with direct-to-consumer model. Features market analysis, sustainability strategy, and 5-year financial projections.',
    created_at: '2024-01-20',
    public_url: '/templates/sustainable-fashion',
    isTemplate: true,
    featured: true
  },
  {
    plan_id: 'template-healthcare-1',
    title: 'Telemedicine Consultation Platform',
    category: 'Healthcare',
    summary: 'Virtual healthcare platform connecting patients with specialists. Comprehensive regulatory analysis, user acquisition, and scaling strategy.',
    created_at: '2024-01-25',
    public_url: '/templates/telemedicine-platform',
    isTemplate: true,
    featured: true
  },
  {
    plan_id: 'template-food-1',
    title: 'Farm-to-Table Delivery Service',
    category: 'Food & Beverage',
    summary: 'Local organic food delivery service. Includes supply chain strategy, customer retention model, and expansion roadmap.',
    created_at: '2024-01-30',
    public_url: '/templates/farm-to-table',
    isTemplate: true,
    featured: true
  },
  {
    plan_id: 'template-fintech-1',
    title: 'Personal Finance App',
    category: 'Finance',
    summary: 'AI-driven personal budgeting and investment app. Features competitor analysis, monetization strategy, and user growth projections.',
    created_at: '2024-02-05',
    public_url: '/templates/personal-finance-app',
    isTemplate: true,
    featured: true
  },
  {
    plan_id: 'template-edtech-1',
    title: 'Online Learning Platform',
    category: 'Education',
    summary: 'Interactive online learning platform for professional skills. Comprehensive market analysis, content strategy, and revenue model.',
    created_at: '2024-02-10',
    public_url: '/templates/online-learning-platform',
    isTemplate: true,
    featured: true
  },
  {
    plan_id: 'template-proptech-1',
    title: 'Property Management SaaS',
    category: 'Real Estate',
    summary: 'Cloud-based property management solution for landlords and property managers. Features pricing strategy and market penetration plan.',
    created_at: '2024-02-15',
    public_url: '/templates/property-management-saas',
    isTemplate: true,
    featured: true
  },
  {
    plan_id: 'template-mobility-1',
    title: 'Electric Bike Sharing Service',
    category: 'Transportation',
    summary: 'Sustainable urban mobility solution with IoT-enabled e-bikes. Includes market sizing, operations plan, and sustainability metrics.',
    created_at: '2024-02-20',
    public_url: '/templates/electric-bike-sharing',
    isTemplate: true,
    featured: true
  },
  {
    plan_id: 'template-wellness-1',
    title: 'Mental Health & Wellness App',
    category: 'Healthcare',
    summary: 'Digital mental health platform with AI-powered personalized therapy sessions. Features compliance analysis and user engagement strategy.',
    created_at: '2024-02-25',
    public_url: '/templates/mental-health-app',
    isTemplate: true,
    featured: true
  },
  {
    plan_id: 'template-cleantech-1',
    title: 'Smart Energy Management System',
    category: 'Technology',
    summary: 'IoT-based energy optimization solution for commercial buildings. Includes ROI analysis, implementation roadmap, and partnership strategy.',
    created_at: '2024-03-01',
    public_url: '/templates/smart-energy-management',
    isTemplate: true,
    featured: true
  }
]

export function PlanGallery({ initialPlans = [], showFilters = true }: PlanGalleryProps) {
  const [plans, setPlans] = useState<PublicPlan[]>([])
  const [loading, setLoading] = useState(false)
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [page, setPage] = useState(1)
  const [hasMore, setHasMore] = useState(true)
  const { staggerAnimation } = useGSAPAnimation()

  // Combine featured templates with user plans for display
  const displayPlans = [
    ...FEATURED_TEMPLATES,
    ...plans
  ].filter(plan => 
    selectedCategory === 'all' || plan.category === selectedCategory
  )

  useEffect(() => {
    // Initialize with templates and any initial plans
    setPlans(initialPlans)
    
    // Animate gallery items
    const timer = setTimeout(() => {
      if (staggerAnimation) {
        staggerAnimation('.gallery-item', 0.6, 0.1, 'fadeIn')
      }
    }, 200)

    return () => clearTimeout(timer)
  }, [initialPlans, staggerAnimation])

  const categories = [
    'all',
    'Technology',
    'Healthcare',
    'E-commerce',
    'Finance',
    'Education',
    'Food & Beverage',
    'Real Estate',
    'Transportation',
    'Entertainment',
    'Other'
  ]

  const fetchPlans = useCallback(async (pageNum = 1, reset = true) => {
    setLoading(true)

    try {
      const params = new URLSearchParams({
        page: pageNum.toString(),
        limit: '12'
      })

      if (selectedCategory !== 'all') {
        params.append('category', selectedCategory)
      }

      const response = await fetch(`/api/plans?${params}`)
      
      if (response.ok) {
        const data = await response.json()
        
        if (reset) {
          setPlans(data.plans)
        } else {
          setPlans(prev => [...prev, ...data.plans])
        }
        
        setHasMore(data.pagination.hasMore)
        setPage(pageNum)
      }
    } catch (error) {
      console.error('Error fetching plans:', error)
    } finally {
      setLoading(false)
    }
  }, [selectedCategory])

  useEffect(() => {
    if (initialPlans.length === 0) {
      fetchPlans()
    }
  }, [fetchPlans, initialPlans.length])

  const handleCategoryChange = (category: string) => {
    setSelectedCategory(category)
    setPage(1)
    fetchPlans(1, true)
  }

  const loadMore = () => {
    fetchPlans(page + 1, false)
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-GB', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })
  }

  return (
    <div className="space-y-6">
      {showFilters && (
        <div className="flex flex-wrap gap-2">
          {categories.map((category) => (
            <Button
              key={category}
              variant={selectedCategory === category ? 'default' : 'outline'}
              size="sm"
              onClick={() => handleCategoryChange(category)}
              className="capitalize"
            >
              {category}
            </Button>
          ))}
        </div>
      )}

      {loading && plans.length === 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Card key={i} className="p-6">
              <div className="animate-pulse">
                <div className="h-4 bg-gray-200 rounded w-3/4 mb-4"></div>
                <div className="h-6 bg-gray-200 rounded w-20 mb-3"></div>
                <div className="space-y-2">
                  <div className="h-3 bg-gray-200 rounded w-full"></div>
                  <div className="h-3 bg-gray-200 rounded w-2/3"></div>
                </div>
                <div className="h-8 bg-gray-200 rounded w-full mt-4"></div>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <>
          {displayPlans.length === 0 ? (
            <Card className="p-12 text-center">
              <h3 className="text-lg font-medium text-foreground mb-2">
                No plans found
              </h3>
              <p className="text-muted-foreground">
                {selectedCategory === 'all' 
                  ? 'No plans available at the moment.' 
                  : `No plans found in the ${selectedCategory} category.`}
              </p>
              {selectedCategory !== 'all' && (
                <Button
                  variant="outline"
                  onClick={() => handleCategoryChange('all')}
                  className="mt-4"
                >
                  View all plans
                </Button>
              )}
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {displayPlans.map((plan) => (
                <Card key={plan.plan_id} className="p-6 hover:shadow-lg transition-shadow gallery-item hover-lift">
                  <div className="space-y-4">
                    <div>
                      <div className="flex justify-between items-start mb-2">
                        <Badge 
                          variant="secondary" 
                          className="text-xs bg-primary/10 text-primary border-primary/20"
                        >
                          {plan.category}
                        </Badge>
                        <span className="text-xs text-muted-foreground">
                          {formatDate(plan.created_at)}
                        </span>
                      </div>
                      <h3 className="font-semibold text-lg line-clamp-2 text-foreground">
                        {plan.title}
                      </h3>
                    </div>

                    <p className="text-muted-foreground text-sm line-clamp-3 leading-relaxed">
                      {plan.summary}
                    </p>

                    <div className="pt-2">
                      <Link href={`/plans/${plan.public_url}`}>
                        <Button className="w-full bg-primary hover:bg-primary/90" size="sm">
                          View Plan
                        </Button>
                      </Link>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}

          {hasMore && displayPlans.length > 0 && (
            <div className="text-center">
              <Button
                variant="outline"
                onClick={loadMore}
                disabled={loading}
                className="border-primary text-primary hover:bg-primary/10"
              >
                {loading ? 'Loading...' : 'Load More'}
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  )
}
