import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import Link from 'next/link'
import { ArrowLeft, Download, Share2, Copy } from 'lucide-react'

export default function SaaSMarketingPlatformTemplate() {
  const markdownContent = `# SaaS Marketing Platform Business Plan

## Executive Summary

**Company Overview:**
MarketingAI Pro is a cutting-edge SaaS platform that leverages artificial intelligence to automate and optimize marketing campaigns for small to medium businesses. Our platform provides comprehensive marketing automation tools, analytics, and AI-driven insights to help businesses increase their conversion rates and ROI.

**Mission Statement:**
To democratize advanced marketing automation by making AI-powered tools accessible and affordable for businesses of all sizes.

**Key Success Factors:**
- Advanced AI algorithms for personalization
- User-friendly interface with minimal learning curve
- Competitive pricing model
- Strong customer support and onboarding
- Continuous feature development based on user feedback

**Financial Highlights:**
- Projected revenue of $2.5M in Year 1
- Break-even expected by Month 18
- 40% gross margin by Year 2
- Target 10,000 active subscribers by Year 3

## Market Analysis

**Industry Overview:**
The global marketing automation software market is valued at $4.06 billion in 2024 and is expected to grow at a CAGR of 9.8% through 2030. This growth is driven by increasing digital transformation, the need for personalized customer experiences, and the rising adoption of AI in marketing.

**Target Market:**
- Small to medium businesses (50-500 employees)
- E-commerce companies
- SaaS startups
- Digital agencies
- Professional services firms

**Market Size:**
- Total Addressable Market (TAM): $4.06B
- Serviceable Addressable Market (SAM): $1.2B
- Serviceable Obtainable Market (SOM): $120M

**Competitive Landscape:**
- **Direct Competitors:** HubSpot, Mailchimp, ActiveCampaign
- **Indirect Competitors:** Salesforce Marketing Cloud, Marketo
- **Competitive Advantages:** 
  - AI-first approach
  - Simplified pricing structure
  - Industry-specific templates
  - Superior customer onboarding

## Product Strategy

**Core Features:**
- AI-powered email marketing automation
- Social media management and scheduling
- Lead scoring and segmentation
- Advanced analytics and reporting
- Landing page builder with A/B testing
- CRM integration capabilities
- Customer journey mapping

**Product Roadmap:**
- **Q1 2024:** MVP launch with core automation features
- **Q2 2024:** Advanced analytics and reporting dashboard
- **Q3 2024:** Social media management integration
- **Q4 2024:** AI-powered content generation tools
- **Q1 2025:** Advanced CRM integrations and API marketplace

**Technology Stack:**
- Frontend: React.js, Next.js, TypeScript
- Backend: Node.js, Python (AI/ML), PostgreSQL
- Cloud Infrastructure: AWS with auto-scaling
- AI/ML: TensorFlow, scikit-learn, OpenAI API
- Security: SOC 2 compliance, end-to-end encryption

## Business Model

**Revenue Streams:**
1. **Subscription Revenue (95%)**
   - Starter Plan: $29/month (up to 1,000 contacts)
   - Growth Plan: $79/month (up to 5,000 contacts)
   - Pro Plan: $149/month (up to 15,000 contacts)
   - Enterprise: Custom pricing

2. **Professional Services (5%)**
   - Setup and migration services
   - Custom integration development
   - Training and consulting

**Customer Acquisition Strategy:**
- Content marketing and SEO
- Freemium model with limited features
- Partner channel program
- Industry conference sponsorships
- Referral program with incentives

**Customer Retention:**
- Dedicated customer success team
- Comprehensive onboarding program
- Regular feature updates and improvements
- Community forum and resource library
- Proactive support and monitoring

## Financial Projections

**Revenue Forecast (5 Years):**
- Year 1: $2,500,000
- Year 2: $6,200,000
- Year 3: $12,800,000
- Year 4: $22,500,000
- Year 5: $35,000,000

**Key Metrics:**
- Customer Acquisition Cost (CAC): $150
- Customer Lifetime Value (LTV): $1,800
- LTV/CAC Ratio: 12:1
- Monthly Churn Rate: 3.5%
- Net Revenue Retention: 115%

**Funding Requirements:**
- Seed Round: $2M (completed)
- Series A: $8M (target for Month 12)
- Total funding needed: $10M over 18 months

## Marketing & Sales Strategy

**Go-to-Market Strategy:**
1. **Phase 1 (Months 1-6):** Product-market fit validation
2. **Phase 2 (Months 7-12):** Scaled customer acquisition
3. **Phase 3 (Year 2+):** Market expansion and feature diversification

**Marketing Channels:**
- **Digital Marketing (60%):** SEO, PPC, social media advertising
- **Content Marketing (25%):** Blog, webinars, whitepapers
- **Partnerships (10%):** Technology integrations, reseller network
- **Events & PR (5%):** Industry conferences, media coverage

**Sales Process:**
- Self-service signup for Starter plan
- Inside sales team for Growth and Pro plans
- Enterprise sales team for custom solutions
- 14-day free trial for all plans
- Automated onboarding and customer success workflows

## Operations Plan

**Team Structure:**
- Engineering: 12 developers (full-stack, AI/ML, DevOps)
- Product: 3 product managers, 2 designers
- Marketing: 5 marketers (content, growth, demand gen)
- Sales: 6 sales reps, 2 sales engineers
- Customer Success: 4 CSMs, 3 support agents
- Operations: CEO, COO, CFO, HR

**Development Process:**
- Agile development with 2-week sprints
- Continuous integration/continuous deployment
- Feature flagging for gradual rollouts
- Customer feedback integration into product roadmap

**Quality Assurance:**
- Automated testing coverage >90%
- Security audits every 6 months
- Performance monitoring and alerting
- Customer feedback tracking and analysis

## Risk Analysis

**Technical Risks:**
- AI algorithm performance and accuracy
- Platform scalability challenges
- Data security and privacy compliance
- Integration complexity with third-party tools

**Market Risks:**
- Increased competition from established players
- Economic downturn affecting SMB spending
- Changes in data privacy regulations
- Customer acquisition cost inflation

**Mitigation Strategies:**
- Continuous AI model improvement and testing
- Scalable cloud infrastructure investment
- Comprehensive security and compliance program
- Diversified customer acquisition channels
- Strong financial reserves and runway management

## Implementation Timeline

**Months 1-3: Foundation**
- Complete MVP development
- Initial customer beta testing
- Team expansion (key hires)
- Basic compliance and security setup

**Months 4-6: Launch**
- Public product launch
- Customer acquisition campaign
- Feature iteration based on feedback
- Partnership development

**Months 7-12: Scale**
- Series A fundraising
- International market expansion
- Advanced feature development
- Team scaling to 30+ employees

**Year 2+: Growth**
- Market leadership establishment
- Advanced AI capabilities
- Enterprise feature development
- Strategic acquisition considerations

This business plan represents a comprehensive roadmap for building a successful SaaS marketing platform that leverages AI to deliver exceptional value to small and medium businesses worldwide.`

  return (
    <>
      <Navbar />
      <main className="pt-16 min-h-screen bg-background">
        <div className="container mx-auto px-4 lg:px-8 py-12">
          {/* Header */}
          <div className="mb-8">
            <Link href="/plan-gallery" className="inline-flex items-center text-muted-foreground hover:text-foreground mb-4">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Gallery
            </Link>
            
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <Badge variant="secondary" className="bg-primary/10 text-primary border-primary/20">
                    Technology
                  </Badge>
                  <span className="text-sm text-muted-foreground">Template</span>
                </div>
                <h1 className="text-3xl md:text-4xl font-bold text-foreground">
                  SaaS Marketing Platform
                </h1>
                <p className="text-muted-foreground mt-2">
                  AI-powered marketing automation platform for small businesses. Includes customer acquisition strategy, subscription model, and growth projections.
                </p>
              </div>
              
              <div className="flex gap-2">
                <Button variant="outline" className="flex items-center gap-2">
                  <Share2 className="w-4 h-4" />
                  Share
                </Button>
                <Button variant="outline" className="flex items-center gap-2">
                  <Copy className="w-4 h-4" />
                  Copy Link
                </Button>
                <Button className="flex items-center gap-2 bg-primary hover:bg-primary/90">
                  <Download className="w-4 h-4" />
                  Use Template
                </Button>
              </div>
            </div>
          </div>

          {/* Content */}
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
            {/* Main Content */}
            <div className="lg:col-span-3">
              <Card className="p-8">
                <div 
                  className="prose prose-lg max-w-none dark:prose-invert"
                  dangerouslySetInnerHTML={{ 
                    __html: markdownContent.split('\n').map(line => {
                      if (line.startsWith('# ')) {
                        return `<h1 class="text-3xl font-bold text-foreground mb-6">${line.substring(2)}</h1>`
                      } else if (line.startsWith('## ')) {
                        return `<h2 class="text-2xl font-semibold text-foreground mt-8 mb-4">${line.substring(3)}</h2>`
                      } else if (line.startsWith('**') && line.endsWith('**')) {
                        return `<p class="font-semibold text-foreground">${line.substring(2, line.length - 2)}</p>`
                      } else if (line.startsWith('- ')) {
                        return `<li class="text-muted-foreground ml-4">${line.substring(2)}</li>`
                      } else if (line.trim() === '') {
                        return '<br/>'
                      } else {
                        return `<p class="text-muted-foreground leading-relaxed">${line}</p>`
                      }
                    }).join('')
                  }}
                />
              </Card>
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Quick Actions */}
              <Card className="p-6">
                <h3 className="font-semibold mb-4 text-foreground">Quick Actions</h3>
                <div className="space-y-3">
                  <Button className="w-full bg-primary hover:bg-primary/90">
                    Use This Template
                  </Button>
                  <Button variant="outline" className="w-full">
                    Download PDF
                  </Button>
                  <Button variant="outline" className="w-full">
                    Share Template
                  </Button>
                </div>
              </Card>

              {/* Template Info */}
              <Card className="p-6">
                <h3 className="font-semibold mb-4 text-foreground">Template Details</h3>
                <div className="space-y-3 text-sm">
                  <div>
                    <div className="text-muted-foreground">Category</div>
                    <div className="font-medium text-foreground">Technology</div>
                  </div>
                  <div>
                    <div className="text-muted-foreground">Industry</div>
                    <div className="font-medium text-foreground">SaaS</div>
                  </div>
                  <div>
                    <div className="text-muted-foreground">Business Model</div>
                    <div className="font-medium text-foreground">Subscription</div>
                  </div>
                  <div>
                    <div className="text-muted-foreground">Target Market</div>
                    <div className="font-medium text-foreground">SMB</div>
                  </div>
                </div>
              </Card>

              {/* Related Templates */}
              <Card className="p-6">
                <h3 className="font-semibold mb-4 text-foreground">Related Templates</h3>
                <div className="space-y-3">
                  <Link href="/templates/personal-finance-app" className="block p-3 border border-border rounded-lg hover:border-primary/50 transition-colors">
                    <div className="font-medium text-sm text-foreground">Personal Finance App</div>
                    <div className="text-xs text-muted-foreground">Finance • SaaS</div>
                  </Link>
                  <Link href="/templates/online-learning-platform" className="block p-3 border border-border rounded-lg hover:border-primary/50 transition-colors">
                    <div className="font-medium text-sm text-foreground">Online Learning Platform</div>
                    <div className="text-xs text-muted-foreground">Education • SaaS</div>
                  </Link>
                </div>
              </Card>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  )
}
