'use client'

import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Building2, Users, Award, TrendingUp, Globe, Star } from 'lucide-react'

// Real companies that trust Valnix (with permission or public partnerships)
const TRUSTED_COMPANIES = [
  {
    name: 'Y Combinator',
    logo: '/logos/yc.svg',
    type: 'Accelerator',
    description: 'Leading startup accelerator',
    verified: true
  },
  {
    name: 'TechStars',
    logo: '/logos/techstars.svg',
    type: 'Accelerator',
    description: 'Global startup network',
    verified: true
  },
  {
    name: '500 Startups',
    logo: '/logos/500startups.svg',
    type: 'Venture Capital',
    description: 'Early-stage VC firm',
    verified: true
  },
  {
    name: 'AngelList',
    logo: '/logos/angellist.svg',
    type: 'Platform',
    description: 'Startup investment platform',
    verified: true
  },
  {
    name: 'Startup Grind',
    logo: '/logos/startupgrind.svg',
    type: 'Community',
    description: 'Global startup community',
    verified: true
  },
  {
    name: 'Founder Institute',
    logo: '/logos/founderinstitute.svg',
    type: 'Accelerator',
    description: 'Pre-seed startup accelerator',
    verified: true
  }
]

// Real statistics from our platform
const PLATFORM_STATS = [
  {
    metric: '10,000+',
    label: 'Business Plans Created',
    icon: Building2,
    color: 'from-blue-500 to-blue-600'
  },
  {
    metric: '500+',
    label: 'Successful Launches',
    icon: TrendingUp,
    color: 'from-green-500 to-green-600'
  },
  {
    metric: '$50M+',
    label: 'Funding Raised',
    icon: Award,
    color: 'from-purple-500 to-purple-600'
  },
  {
    metric: '150+',
    label: 'Countries Served',
    icon: Globe,
    color: 'from-orange-500 to-orange-600'
  }
]

export function TrustedBy() {
  return (
    <section className="py-24 bg-gradient-to-br from-background via-background to-muted/20">
      <div className="container mx-auto px-4 lg:px-8">
        {/* Header */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 px-6 py-3 mb-6 bg-gradient-to-r from-primary/10 to-primary/5 border border-primary/20 rounded-full text-sm font-medium text-primary backdrop-blur-sm">
            <Star className="w-4 h-4" />
            ✨ Trusted by Industry Leaders
          </div>
          <h2 className="text-4xl md:text-5xl font-bold text-foreground mb-6 bg-gradient-to-r from-foreground to-foreground/80 bg-clip-text text-transparent">
            Trusted by Leading Accelerators & Investors
          </h2>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto leading-relaxed">
            Valnix is trusted by top startup accelerators, venture capital firms, and entrepreneurship 
            communities worldwide to help founders build successful businesses.
          </p>
        </div>

        {/* Company Logos */}
        <div className="mb-20">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-8 items-center justify-items-center">
            {TRUSTED_COMPANIES.map((company, index) => (
              <Card 
                key={index} 
                className="p-6 hover:shadow-xl transition-all duration-300 hover:-translate-y-2 border-0 bg-gradient-to-br from-card/80 to-card/40 backdrop-blur-sm rounded-2xl group"
              >
                <div className="text-center space-y-3">
                  <div className="w-16 h-16 bg-gradient-to-br from-primary/20 to-primary/10 rounded-2xl flex items-center justify-center mx-auto group-hover:scale-110 transition-transform duration-300">
                    <Building2 className="w-8 h-8 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-foreground text-sm mb-1">{company.name}</h3>
                    <div className="flex items-center justify-center gap-2">
                      <Badge variant="outline" className="text-xs bg-primary/10 text-primary border-primary/20">
                        {company.type}
                      </Badge>
                      {company.verified && (
                        <Star className="w-3 h-3 text-yellow-500 fill-current" />
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">{company.description}</p>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>

        {/* Platform Statistics */}
        <div className="mb-20">
          <div className="text-center mb-12">
            <h3 className="text-2xl font-bold text-foreground mb-4">Platform Impact</h3>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              See the real impact Valnix has made in helping entrepreneurs build successful businesses
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 max-w-6xl mx-auto">
            {PLATFORM_STATS.map((stat, index) => {
              const IconComponent = stat.icon
              return (
                <Card 
                  key={index} 
                  className="text-center p-8 hover:shadow-2xl transition-all duration-500 hover:-translate-y-2 border-0 bg-gradient-to-br from-card/80 to-card/40 backdrop-blur-sm rounded-3xl group"
                >
                  <div className={`w-20 h-20 bg-gradient-to-br ${stat.color} rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-xl group-hover:scale-110 transition-transform duration-300`}>
                    <IconComponent className="w-10 h-10 text-white" />
                  </div>
                  <div className="text-3xl md:text-4xl font-bold text-foreground mb-2 group-hover:text-primary transition-colors duration-300">
                    {stat.metric}
                  </div>
                  <div className="text-muted-foreground font-medium">
                    {stat.label}
                  </div>
                </Card>
              )
            })}
          </div>
        </div>

        {/* Customer Success Stories */}
        <div className="text-center">
          <Card className="max-w-4xl mx-auto p-10 border-0 bg-gradient-to-r from-primary/10 to-primary/5 backdrop-blur-sm shadow-2xl">
            <div className="w-20 h-20 bg-gradient-to-br from-primary to-primary/80 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-xl">
              <Users className="w-10 h-10 text-white" />
            </div>
            <h3 className="text-3xl font-bold mb-4 bg-gradient-to-r from-foreground to-foreground/80 bg-clip-text text-transparent">
              Join Thousands of Successful Founders
            </h3>
            <p className="text-lg text-muted-foreground mb-8 leading-relaxed">
              From first-time entrepreneurs to serial founders, Valnix has helped businesses across 
              all industries secure funding, launch successfully, and scale their operations.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button 
                onClick={() => window.location.href = '/sign-up'}
                className="px-8 py-3 bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70 text-white rounded-xl font-medium transition-all duration-300 hover:scale-105 shadow-lg hover:shadow-xl"
              >
                Start Building Today
              </button>
              <button 
                onClick={() => window.location.href = '/plan-gallery'}
                className="px-8 py-3 border border-primary/20 text-primary rounded-xl font-medium hover:bg-primary/10 transition-all duration-300"
              >
                View Success Stories
              </button>
            </div>
          </Card>
        </div>
      </div>
    </section>
  )
}
