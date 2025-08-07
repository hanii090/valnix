import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Book, FileText, Video, MessageCircle, ExternalLink, Search } from 'lucide-react'
import Link from 'next/link'

export default function DocsPage() {
  const docSections = [
    {
      id: 'getting-started',
      title: 'Getting Started',
      icon: Book,
      description: 'Everything you need to know to start using Valnix',
      articles: [
        { title: 'Quick Start Guide', description: 'Get up and running in 5 minutes', time: '5 min' },
        { title: 'Creating Your First Business Plan', description: 'Step-by-step walkthrough', time: '10 min' },
        { title: 'Understanding AI Analysis', description: 'How our AI tools work', time: '8 min' },
        { title: 'Account Setup & Billing', description: 'Manage your subscription', time: '3 min' }
      ]
    },
    {
      id: 'tools',
      title: 'AI Tools',
      icon: FileText,
      description: 'Learn how to use each AI-powered business tool',
      articles: [
        { title: 'Competitor Analysis Tool', description: 'Research your competition effectively', time: '7 min' },
        { title: 'Idea Refiner', description: 'Validate and improve your business concept', time: '6 min' },
        { title: 'Pitch Generator', description: 'Create compelling investor pitches', time: '9 min' },
        { title: 'Market Validation', description: 'Test your market assumptions', time: '8 min' },
        { title: 'Pitch Deck Builder', description: 'Build presentation-ready slides', time: '12 min' },
        { title: 'Plan Comparator', description: 'Compare different business strategies', time: '5 min' }
      ]
    },
    {
      id: 'best-practices',
      title: 'Best Practices',
      icon: MessageCircle,
      description: 'Tips and strategies from successful entrepreneurs',
      articles: [
        { title: 'Writing Effective Prompts', description: 'Get better AI responses', time: '6 min' },
        { title: 'Financial Modeling Basics', description: 'Create realistic projections', time: '15 min' },
        { title: 'Investor Pitch Essentials', description: 'What investors want to see', time: '10 min' },
        { title: 'Market Research Strategies', description: 'Validate your assumptions', time: '12 min' }
      ]
    },
    {
      id: 'advanced',
      title: 'Advanced Features',
      icon: Video,
      description: 'Make the most of Valnix\'s powerful features',
      articles: [
        { title: 'Export & Sharing Options', description: 'Share your plans professionally', time: '4 min' },
        { title: 'Collaboration Features', description: 'Work with your team', time: '8 min' },
        { title: 'Analytics & Insights', description: 'Track your progress', time: '6 min' },
        { title: 'API Integration', description: 'Connect with other tools', time: '20 min' }
      ]
    }
  ]

  const quickLinks = [
    { title: 'Frequently Asked Questions', href: '#faq', icon: MessageCircle },
    { title: 'Video Tutorials', href: '#tutorials', icon: Video },
    { title: 'Contact Support', href: '/support', icon: MessageCircle },
    { title: 'Feature Requests', href: '/support', icon: FileText }
  ]

  return (
    <>
      <Navbar />
      <main className="pt-16 min-h-screen bg-background">
        <div className="container mx-auto px-4 lg:px-8 py-12">
          {/* Hero Section */}
          <div className="text-center mb-16">
            <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-6">
              <span className="bg-gradient-to-r from-brand to-brand-light bg-clip-text text-transparent">Documentation</span>
            </h1>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto leading-relaxed">
              Everything you need to master Valnix and build successful business plans. 
              Guides, tutorials, and best practices from our team and community.
            </p>
          </div>

          {/* Search */}
          <div className="max-w-2xl mx-auto mb-16">
            <div className="relative">
              <Search className="w-5 h-5 absolute left-4 top-1/2 transform -translate-y-1/2 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search documentation..."
                className="w-full pl-12 pr-4 py-3 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand"
              />
            </div>
          </div>

          {/* Quick Links */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-16">
            {quickLinks.map((link, index) => {
              const IconComponent = link.icon
              return (
                <Card key={index} className="p-6 hover:shadow-lg transition-shadow cursor-pointer">
                  <Link href={link.href} className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-brand/10 rounded-lg flex items-center justify-center">
                      <IconComponent className="w-5 h-5 text-brand" />
                    </div>
                    <span className="font-medium text-foreground">{link.title}</span>
                    <ExternalLink className="w-4 h-4 text-muted-foreground ml-auto" />
                  </Link>
                </Card>
              )
            })}
          </div>

          {/* Documentation Sections */}
          <div className="space-y-12">
            {docSections.map((section) => {
              const IconComponent = section.icon
              return (
                <div key={section.id}>
                  <div className="flex items-center mb-8">
                    <div className="w-12 h-12 bg-brand/10 rounded-xl flex items-center justify-center mr-4">
                      <IconComponent className="w-6 h-6 text-brand" />
                    </div>
                    <div>
                      <h2 className="text-2xl font-bold text-foreground">{section.title}</h2>
                      <p className="text-muted-foreground">{section.description}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {section.articles.map((article, index) => (
                      <Card key={index} className="p-6 hover:shadow-lg transition-shadow cursor-pointer group">
                        <div className="space-y-3">
                          <div className="flex justify-between items-start">
                            <h3 className="font-semibold text-foreground group-hover:text-brand transition-colors">
                              {article.title}
                            </h3>
                            <Badge variant="outline" className="text-xs">
                              {article.time}
                            </Badge>
                          </div>
                          <p className="text-muted-foreground text-sm leading-relaxed">
                            {article.description}
                          </p>
                          <div className="flex items-center text-brand text-sm">
                            Read more
                            <ExternalLink className="w-3 h-3 ml-1" />
                          </div>
                        </div>
                      </Card>
                    ))}
                  </div>
                </div>
              )
            })}
          </div>

          {/* FAQ Preview */}
          <div className="mt-20">
            <h2 className="text-2xl font-bold text-foreground mb-8">Frequently Asked Questions</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card className="p-6">
                <h3 className="font-semibold text-foreground mb-2">How accurate are the AI-generated business plans?</h3>
                <p className="text-muted-foreground text-sm">
                  Our AI models are trained on thousands of successful business plans and provide excellent starting points. 
                  We recommend reviewing and customizing the output for your specific situation.
                </p>
              </Card>
              <Card className="p-6">
                <h3 className="font-semibold text-foreground mb-2">Can I export my business plans?</h3>
                <p className="text-muted-foreground text-sm">
                  Yes! All paid plans include PDF export functionality. You can also copy content as markdown 
                  or plain text for use in other applications.
                </p>
              </Card>
              <Card className="p-6">
                <h3 className="font-semibold text-foreground mb-2">Do you offer team collaboration?</h3>
                <p className="text-muted-foreground text-sm">
                  Pro and Business plans include team collaboration features, allowing multiple team members 
                  to work on business plans together with version control.
                </p>
              </Card>
              <Card className="p-6">
                <h3 className="font-semibold text-foreground mb-2">What kind of support do you offer?</h3>
                <p className="text-muted-foreground text-sm">
                  Free users get community support. Paid users receive email support with response times 
                  based on their plan level. Business plan users get dedicated account management.
                </p>
              </Card>
            </div>
          </div>

          {/* Need Help Section */}
          <Card className="p-12 text-center mt-16 bg-gradient-to-r from-brand/5 to-brand-light/5">
            <MessageCircle className="w-12 h-12 text-brand mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-foreground mb-4">Need More Help?</h2>
            <p className="text-muted-foreground mb-8 max-w-2xl mx-auto">
              Can&apos;t find what you&apos;re looking for? Our support team is here to help you succeed.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button asChild>
                <Link href="/support">Contact Support</Link>
              </Button>
              <Button variant="outline" asChild>
                <Link href="/dashboard">Try It Now</Link>
              </Button>
            </div>
          </Card>

          {/* Coming Soon Notice */}
          <div className="text-center mt-12">
            <Card className="p-8 bg-yellow-50 border-yellow-200">
              <h3 className="text-lg font-semibold text-yellow-800 mb-2">Coming Soon!</h3>
              <p className="text-yellow-700">
                Our comprehensive documentation is currently under development. 
                <Link href="/support" className="text-yellow-800 underline ml-1">
                  Contact support
                </Link> if you need immediate help.
              </p>
            </Card>
          </div>
        </div>
      </main>
      <Footer />
    </>
  )
}
