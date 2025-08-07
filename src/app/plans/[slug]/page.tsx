/* eslint-disable @typescript-eslint/no-explicit-any */
import { notFound } from 'next/navigation'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Calendar } from 'lucide-react'

interface PublicPlanPageProps {
  params: Promise<{
    slug: string
  }>
}

export default async function PublicPlanPage({ params }: PublicPlanPageProps) {
  // Fetch the plan data
  let plan: any = null
  
  try {
    const { slug } = await params
    const response = await fetch(`${process.env.NEXT_PUBLIC_APP_URL}/api/plans/${slug}`, {
      next: { revalidate: 3600 } // Revalidate every hour
    })
    
    if (response.ok) {
      const data = await response.json()
      plan = data.plan
    }
  } catch (error) {
    console.error('Error fetching plan:', error)
  }

  if (!plan) {
    notFound()
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-GB', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })
  }

  return (
    <>
      <Navbar />
      <main className="pt-16 min-h-screen bg-background">
        <div className="container mx-auto px-4 lg:px-8 py-12">
          {/* Header */}
          <div className="mb-8">
            <div className="flex items-center gap-4 mb-4">
              <Badge variant="secondary">{plan.category}</Badge>
              <div className="flex items-center gap-1 text-sm text-muted-foreground">
                <Calendar size={16} />
                <span>{formatDate(plan.created_at)}</span>
              </div>
            </div>
            
            <h1 className="text-4xl font-bold text-foreground mb-4">
              {plan.title}
            </h1>
            
            <p className="text-lg text-muted-foreground max-w-3xl">
              {plan.summary}
            </p>
          </div>

          {/* Plan Content */}
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
            <div className="lg:col-span-3">
              <Card className="p-8">
                <div 
                  className="prose prose-lg max-w-none"
                  dangerouslySetInnerHTML={{ 
                    __html: plan.markdown_output.replace(/\n/g, '<br/>') 
                  }}
                />
              </Card>
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Share Options */}
              <Card className="p-6">
                <h3 className="font-semibold mb-4">Share This Plan</h3>
                <div className="space-y-3">
                  <Button
                    variant="outline"
                    className="w-full"
                    onClick={() => {
                      navigator.clipboard.writeText(window.location.href)
                      alert('Link copied to clipboard!')
                    }}
                  >
                    Copy Link
                  </Button>
                  
                  <Button
                    variant="outline"
                    className="w-full"
                    onClick={() => {
                      const text = `Check out this business plan: ${plan.title}`
                      const url = encodeURIComponent(window.location.href)
                      window.open(`https://twitter.com/intent/tweet?text=${text}&url=${url}`, '_blank')
                    }}
                  >
                    Share on Twitter
                  </Button>
                  
                  <Button
                    variant="outline"
                    className="w-full"
                    onClick={() => {
                      const url = encodeURIComponent(window.location.href)
                      window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${url}`, '_blank')
                    }}
                  >
                    Share on LinkedIn
                  </Button>
                </div>
              </Card>

              {/* Create Your Own */}
              <Card className="p-6">
                <h3 className="font-semibold mb-2">Create Your Own</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Get started with Valnix AI and create your own business plan.
                </p>
                <div className="space-y-2">
                  <a href="/dashboard">
                    <Button className="w-full">
                      Start Building
                    </Button>
                  </a>
                  <a href="/plan-gallery">
                    <Button variant="outline" className="w-full">
                      Browse More Plans
                    </Button>
                  </a>
                </div>
              </Card>

              {/* Disclaimer */}
              <Card className="p-6 bg-yellow-50 border-yellow-200">
                <h3 className="font-semibold mb-2 text-yellow-800">Disclaimer</h3>
                <p className="text-xs text-yellow-700">
                  This business plan was generated using AI assistance. 
                  While comprehensive, it should be used as a starting point 
                  and reviewed by qualified professionals before implementation.
                </p>
              </Card>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  )
}

// Generate metadata for SEO
export async function generateMetadata({ params }: PublicPlanPageProps) {
  try {
    const { slug } = await params
    const response = await fetch(`${process.env.NEXT_PUBLIC_APP_URL}/api/plans/${slug}`)
    
    if (response.ok) {
      const data = await response.json()
      const plan = data.plan
      
      return {
        title: `${plan.title} | Valnix Business Plan Gallery`,
        description: plan.summary,
        openGraph: {
          title: plan.title,
          description: plan.summary,
          type: 'article',
          publishedTime: plan.created_at,
          tags: [plan.category],
        },
        twitter: {
          card: 'summary_large_image',
          title: plan.title,
          description: plan.summary,
        }
      }
    }
  } catch (error) {
    console.error('Error generating metadata:', error)
  }

  return {
    title: 'Business Plan | Valnix',
    description: 'View this business plan created with Valnix AI'
  }
}
