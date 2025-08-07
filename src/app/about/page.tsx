import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Users, Target, Zap, Award } from 'lucide-react'
import { brandGradients } from '@/lib/utils'
import Link from 'next/link'

export default function AboutPage() {
  return (
    <>
      <Navbar />
      <main className="pt-16 min-h-screen bg-background">
        <div className="container mx-auto px-4 lg:px-8 py-12">
          {/* Hero Section */}
          <div className="text-center mb-16">
            <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-6">
              About <span className={brandGradients.text}>Valnix</span>
            </h1>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto leading-relaxed">
              We&apos;re building the future of business planning with AI-powered tools that help founders 
              turn ideas into successful companies.
            </p>
          </div>

          {/* Mission Section */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 mb-16">
            <div>
              <h2 className="text-3xl font-bold text-foreground mb-6">Our Mission</h2>
              <p className="text-lg text-muted-foreground leading-relaxed mb-6">
                To democratize business planning and make professional-grade business tools accessible 
                to every founder, regardless of their experience or resources.
              </p>
              <p className="text-muted-foreground leading-relaxed">
                We believe that great ideas deserve great execution. That&apos;s why we&apos;ve created an 
                AI-powered platform that guides entrepreneurs through every step of building a 
                successful business plan.
              </p>
            </div>
            <div className="bg-gradient-to-br from-brand/10 to-brand-light/10 rounded-2xl p-8">
              <Target className="w-12 h-12 text-brand mb-4" />
              <h3 className="text-xl font-semibold text-foreground mb-3">Built for Founders</h3>
              <p className="text-muted-foreground">
                Every feature we build is designed with founders in mind. From idea validation 
                to pitch deck creation, we provide the tools you need to succeed.
              </p>
            </div>
          </div>

          {/* Values Section */}
          <div className="mb-16">
            <h2 className="text-3xl font-bold text-foreground text-center mb-12">Our Values</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <Card className="p-8 text-center">
                <Users className="w-12 h-12 text-brand mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-foreground mb-3">Community First</h3>
                <p className="text-muted-foreground">
                  We build for our community of entrepreneurs and listen to their feedback 
                  to continuously improve our platform.
                </p>
              </Card>
              <Card className="p-8 text-center">
                <Zap className="w-12 h-12 text-brand mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-foreground mb-3">Innovation</h3>
                <p className="text-muted-foreground">
                  We leverage the latest AI technology to provide insights that were once 
                  only available to Fortune 500 companies.
                </p>
              </Card>
              <Card className="p-8 text-center">
                <Award className="w-12 h-12 text-brand mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-foreground mb-3">Excellence</h3>
                <p className="text-muted-foreground">
                  Every tool we create is built to professional standards, helping you 
                  create business plans that impress investors.
                </p>
              </Card>
            </div>
          </div>

          {/* Story Section */}
          <Card className="p-12 mb-16">
            <h2 className="text-3xl font-bold text-foreground mb-6">Our Story</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
              <div>
                <p className="text-muted-foreground leading-relaxed mb-4">
                  Valnix was born from the frustration of watching talented founders struggle 
                  with business planning. Traditional tools were either too complex or too 
                  simple, and professional consulting was out of reach for most startups.
                </p>
                <p className="text-muted-foreground leading-relaxed mb-4">
                  We saw an opportunity to level the playing field using AI. By combining 
                  machine learning with proven business frameworks, we created a platform 
                  that provides expert-level insights at a fraction of the cost.
                </p>
                <p className="text-muted-foreground leading-relaxed">
                  Today, thousands of founders use Valnix to validate their ideas, create 
                  compelling business plans, and secure funding for their ventures.
                </p>
              </div>
              <div className="bg-gradient-to-br from-brand/5 to-brand-light/5 rounded-xl p-8">
                <div className="text-center">
                  <div className="text-4xl font-bold text-brand mb-2">10,000+</div>
                  <div className="text-muted-foreground mb-4">Business Plans Created</div>
                  
                  <div className="text-4xl font-bold text-brand mb-2">$50M+</div>
                  <div className="text-muted-foreground mb-4">Funding Raised by Users</div>
                  
                  <div className="text-4xl font-bold text-brand mb-2">500+</div>
                  <div className="text-muted-foreground">Successful Launches</div>
                </div>
              </div>
            </div>
          </Card>

          {/* CTA Section */}
          <div className="text-center">
            <h2 className="text-3xl font-bold text-foreground mb-6">Ready to Build Your Business?</h2>
            <p className="text-lg text-muted-foreground mb-8 max-w-2xl mx-auto">
              Join thousands of successful founders who have used Valnix to turn their 
              ideas into thriving businesses.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button asChild size="lg">
                <Link href="/dashboard">Start Building Now</Link>
              </Button>
              <Button variant="outline" size="lg" asChild>
                <Link href="/pricing">View Pricing</Link>
              </Button>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  )
}
