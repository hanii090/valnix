import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Eye, Download, Search, Filter, Sparkles, Rocket, Target, Award, Zap, Crown, TrendingUp, Users, Globe } from 'lucide-react'

// Mock data - in production this would come from the database
const samplePlans = [
  {
    id: '1',
    title: 'SaaS Subscription Platform',
    category: 'Technology',
    summary: 'A comprehensive business plan for a B2B SaaS platform with recurring revenue model.',
    tags: ['SaaS', 'B2B', 'Subscription', 'Technology'],
    publicUrl: '/plans/saas-platform',
    createdAt: '2024-01-15'
  },
  {
    id: '2',
    title: 'E-commerce Fashion Brand',
    category: 'Retail',
    summary: 'Detailed plan for launching a sustainable fashion brand with online-first approach.',
    tags: ['E-commerce', 'Fashion', 'Sustainability', 'Retail'],
    publicUrl: '/plans/fashion-brand',
    createdAt: '2024-01-10'
  },
  {
    id: '3',
    title: 'Food Delivery Service',
    category: 'Food & Beverage',
    summary: 'Business plan for a local food delivery service focusing on healthy meal options.',
    tags: ['Food', 'Delivery', 'Health', 'Local'],
    publicUrl: '/plans/food-delivery',
    createdAt: '2024-01-05'
  },
  {
    id: '4',
    title: 'Mobile App Development',
    category: 'Technology',
    summary: 'Plan for a mobile app development agency specializing in custom solutions.',
    tags: ['Mobile', 'Development', 'Agency', 'Custom'],
    publicUrl: '/plans/mobile-app-dev',
    createdAt: '2024-01-01'
  }
]

export function PlanGalleryContent() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20">
      <div className="container mx-auto px-4 lg:px-8 py-16">
        {/* Header */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 px-6 py-3 mb-6 bg-gradient-to-r from-primary/10 to-primary/5 border border-primary/20 rounded-full text-sm font-medium text-primary backdrop-blur-sm">
            <Sparkles className="w-4 h-4" />
            ✨ Curated Collection
          </div>
          <h1 className="text-5xl font-bold text-foreground mb-6 bg-gradient-to-r from-foreground to-foreground/80 bg-clip-text text-transparent">
            Plan Gallery
          </h1>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto leading-relaxed">
            Browse curated business plans from successful entrepreneurs. Get inspired and learn from real examples.
          </p>
        </div>

        {/* Enhanced Filters */}
        <div className="flex flex-wrap gap-3 justify-center mb-12">
          <Badge variant="secondary" className="cursor-pointer hover:bg-primary/20 transition-colors px-4 py-2 text-sm font-medium bg-gradient-to-r from-primary/20 to-primary/10 border-primary/30">
            <Filter className="w-4 h-4 mr-2" />
            All Categories
          </Badge>
          <Badge variant="outline" className="cursor-pointer hover:bg-primary/10 transition-colors px-4 py-2 text-sm font-medium">
            <Globe className="w-4 h-4 mr-2" />
            Technology
          </Badge>
          <Badge variant="outline" className="cursor-pointer hover:bg-primary/10 transition-colors px-4 py-2 text-sm font-medium">
            <Users className="w-4 h-4 mr-2" />
            Retail
          </Badge>
          <Badge variant="outline" className="cursor-pointer hover:bg-primary/10 transition-colors px-4 py-2 text-sm font-medium">
            <TrendingUp className="w-4 h-4 mr-2" />
            Food & Beverage
          </Badge>
        </div>

        {/* Enhanced Plans Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-7xl mx-auto">
          {samplePlans.map((plan) => (
            <Card key={plan.id} className="group p-8 hover:shadow-2xl transition-all duration-500 hover:-translate-y-2 border-0 bg-gradient-to-br from-card/80 to-card/40 backdrop-blur-sm rounded-3xl">
              <div className="space-y-4">
                {/* Enhanced Header */}
                <div>
                  <div className="flex items-start justify-between mb-4">
                    <Badge variant="secondary" className="text-sm font-medium bg-gradient-to-r from-primary/20 to-primary/10 border-primary/30">
                      {plan.category}
                    </Badge>
                    <span className="text-xs text-muted-foreground bg-muted/50 px-2 py-1 rounded-lg">
                      {new Date(plan.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <h3 className="text-xl font-bold mb-3 text-foreground group-hover:text-primary transition-colors duration-300">{plan.title}</h3>
                  <p className="text-muted-foreground leading-relaxed">{plan.summary}</p>
                </div>

                {/* Enhanced Tags */}
                <div className="flex flex-wrap gap-2">
                  {plan.tags.map((tag) => (
                    <Badge key={tag} variant="outline" className="text-xs px-3 py-1 border-muted/50 hover:border-primary/30 transition-colors">
                      {tag}
                    </Badge>
                  ))}
                </div>

                {/* Enhanced Actions */}
                <div className="flex gap-3 pt-4">
                  <Button 
                    variant="outline" 
                    size="lg" 
                    className="flex-1 bg-gradient-to-r from-primary/10 to-primary/5 border-primary/20 hover:border-primary/30 hover:bg-primary/20 transition-all duration-300 group-hover:scale-105"
                    onClick={() => window.open(plan.publicUrl, '_blank')}
                  >
                    <Eye className="w-4 h-4 mr-2" />
                    View Plan
                  </Button>
                  <Button 
                    variant="outline" 
                    size="lg" 
                    className="flex-1 bg-gradient-to-r from-primary/10 to-primary/5 border-primary/20 hover:border-primary/30 hover:bg-primary/20 transition-all duration-300 group-hover:scale-105"
                    onClick={() => window.open(`${plan.publicUrl}/export`, '_blank')}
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
                className="bg-white/10 backdrop-blur-sm border-white/20 text-foreground hover:bg-white/20 hover:border-white/30 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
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
