import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import Link from 'next/link'
import { ArrowLeft, Download, Share2, Copy, Construction } from 'lucide-react'

// This is a dynamic catch-all template page for templates that aren't fully built yet
export default function TemplateComingSoon() {
  const templates: Record<string, {title: string, category: string, description: string}> = {
    'farm-to-table': {
      title: 'Farm-to-Table Delivery Service',
      category: 'Food & Beverage',
      description: 'Local organic food delivery service. Includes supply chain strategy, customer retention model, and expansion roadmap.'
    },
    'personal-finance-app': {
      title: 'Personal Finance App',
      category: 'Finance',
      description: 'AI-driven personal budgeting and investment app. Features competitor analysis, monetization strategy, and user growth projections.'
    },
    'online-learning-platform': {
      title: 'Online Learning Platform',
      category: 'Education',
      description: 'Interactive online learning platform for professional skills. Comprehensive market analysis, content strategy, and revenue model.'
    },
    'property-management-saas': {
      title: 'Property Management SaaS',
      category: 'Real Estate',
      description: 'Cloud-based property management solution for landlords and property managers. Features pricing strategy and market penetration plan.'
    },
    'electric-bike-sharing': {
      title: 'Electric Bike Sharing Service',
      category: 'Transportation',
      description: 'Sustainable urban mobility solution with IoT-enabled e-bikes. Includes market sizing, operations plan, and sustainability metrics.'
    },
    'mental-health-app': {
      title: 'Mental Health & Wellness App',
      category: 'Healthcare',
      description: 'Digital mental health platform with AI-powered personalized therapy sessions. Features compliance analysis and user engagement strategy.'
    },
    'smart-energy-management': {
      title: 'Smart Energy Management System',
      category: 'Technology',
      description: 'IoT-based energy optimization solution for commercial buildings. Includes ROI analysis, implementation roadmap, and partnership strategy.'
    }
  }

  // Get the slug from the URL (this would need to be dynamic in a real implementation)
  const slug = typeof window !== 'undefined' ? window.location.pathname.split('/').pop() : 'template'
  const template = templates[slug || ''] || {
    title: 'Business Plan Template',
    category: 'Business',
    description: 'Comprehensive business plan template with detailed sections and examples.'
  }

  return (
    <>
      <Navbar />
      <main className="pt-16 min-h-screen bg-background">
        <div className="container mx-auto px-4 lg:px-8 py-12">
          {/* Header */}
          <div className="mb-8">
            <Link href="/plan-gallery">
              <Button variant="ghost" className="mb-4">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Gallery
              </Button>
            </Link>
            
            <div className="flex items-center gap-4 mb-4">
              <Badge variant="secondary">{template.category}</Badge>
              <div className="flex items-center gap-1 text-sm text-muted-foreground">
                <span>Template</span>
              </div>
            </div>
            
            <h1 className="text-4xl font-bold text-foreground mb-4">
              {template.title}
            </h1>
            
            <p className="text-lg text-muted-foreground max-w-3xl">
              {template.description}
            </p>
          </div>

          {/* Coming Soon Notice */}
          <Card className="p-12 text-center">
            <div className="w-24 h-24 bg-brand/10 rounded-full flex items-center justify-center mx-auto mb-6">
              <Construction className="w-12 h-12 text-brand" />
            </div>
            
            <h2 className="text-2xl font-bold text-foreground mb-4">
              Template Coming Soon!
            </h2>
            
            <p className="text-muted-foreground mb-8 max-w-2xl mx-auto">
              We're currently developing this comprehensive business plan template. 
              In the meantime, you can create a similar plan using our AI-powered tools.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button asChild>
                <Link href="/dashboard">Create Custom Plan</Link>
              </Button>
              <Button variant="outline" asChild>
                <Link href="/tools/competitor-analysis">Try AI Tools</Link>
              </Button>
              <Button variant="outline" asChild>
                <Link href="/plan-gallery">Browse Other Templates</Link>
              </Button>
            </div>
          </Card>

          {/* Alternative Templates */}
          <div className="mt-16">
            <h3 className="text-xl font-semibold text-foreground mb-8 text-center">
              Available Templates
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <Card className="p-6 hover:shadow-lg transition-shadow">
                <Badge variant="secondary" className="mb-3">Technology</Badge>
                <h4 className="font-semibold text-foreground mb-2">SaaS Marketing Platform</h4>
                <p className="text-muted-foreground text-sm mb-4">
                  AI-powered marketing automation platform for small businesses.
                </p>
                <Button variant="outline" size="sm" asChild className="w-full">
                  <Link href="/templates/saas-marketing-platform">View Template</Link>
                </Button>
              </Card>
              
              <Card className="p-6 hover:shadow-lg transition-shadow">
                <Badge variant="secondary" className="mb-3">E-commerce</Badge>
                <h4 className="font-semibold text-foreground mb-2">Sustainable Fashion</h4>
                <p className="text-muted-foreground text-sm mb-4">
                  Eco-friendly fashion brand with direct-to-consumer model.
                </p>
                <Button variant="outline" size="sm" asChild className="w-full">
                  <Link href="/templates/sustainable-fashion">View Template</Link>
                </Button>
              </Card>
              
              <Card className="p-6 hover:shadow-lg transition-shadow">
                <Badge variant="secondary" className="mb-3">Healthcare</Badge>
                <h4 className="font-semibold text-foreground mb-2">Telemedicine Platform</h4>
                <p className="text-muted-foreground text-sm mb-4">
                  Virtual healthcare platform connecting patients with specialists.
                </p>
                <Button variant="outline" size="sm" asChild className="w-full">
                  <Link href="/templates/telemedicine-platform">View Template</Link>
                </Button>
              </Card>
            </div>
          </div>

          {/* Newsletter Signup */}
          <div className="mt-16">
            <Card className="p-8 text-center bg-gradient-to-r from-brand/5 to-brand-light/5">
              <h3 className="text-xl font-semibold text-foreground mb-4">
                Get Notified When New Templates Launch
              </h3>
              <p className="text-muted-foreground mb-6">
                Be the first to access new business plan templates and AI features.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center max-w-md mx-auto">
                <input
                  type="email"
                  placeholder="Enter your email"
                  className="flex-1 px-4 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-brand/20"
                  disabled
                />
                <Button disabled>Notify Me</Button>
              </div>
            </Card>
          </div>
        </div>
      </main>
      <Footer />
    </>
  )
}
