'use client'

import { useState, useEffect, useCallback } from 'react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import Link from 'next/link'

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

export function PlanGallery({ initialPlans = [], showFilters = true }: PlanGalleryProps) {
  const [plans, setPlans] = useState<PublicPlan[]>(initialPlans)
  const [loading, setLoading] = useState(false)
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [page, setPage] = useState(1)
  const [hasMore, setHasMore] = useState(true)

  const categories = [
    'all',
    'Technology',
    'Healthcare',
    'E-commerce',
    'Finance',
    'Education',
    'Food & Beverage',
    'Real Estate',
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
          {plans.length === 0 ? (
            <Card className="p-12 text-center">
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                No plans found
              </h3>
              <p className="text-gray-600">
                {selectedCategory === 'all' 
                  ? 'No public plans have been shared yet.' 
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
              {plans.map((plan) => (
                <Card key={plan.plan_id} className="p-6 hover:shadow-lg transition-shadow">
                  <div className="space-y-4">
                    <div>
                      <div className="flex justify-between items-start mb-2">
                        <Badge variant="secondary" className="text-xs">
                          {plan.category}
                        </Badge>
                        <span className="text-xs text-gray-500">
                          {formatDate(plan.created_at)}
                        </span>
                      </div>
                      <h3 className="font-semibold text-lg line-clamp-2">
                        {plan.title}
                      </h3>
                    </div>

                    <p className="text-gray-600 text-sm line-clamp-3">
                      {plan.summary}
                    </p>

                    <div className="pt-2">
                      <Link href={`/plans/${plan.public_url}`}>
                        <Button className="w-full" size="sm">
                          View Plan
                        </Button>
                      </Link>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}

          {hasMore && plans.length > 0 && (
            <div className="text-center">
              <Button
                variant="outline"
                onClick={loadMore}
                disabled={loading}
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
