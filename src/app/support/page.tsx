import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { MessageCircle, Mail, Phone, Clock, CheckCircle, AlertCircle } from 'lucide-react'
import Link from 'next/link'

export default function SupportPage() {
  const supportChannels = [
    {
      title: 'Email Support',
      description: 'Get help with technical issues, billing questions, or general inquiries',
      icon: Mail,
      contact: 'support@valnix.com',
      responseTime: '24 hours',
      availability: 'Monday - Friday',
      badge: 'Most Popular'
    },
    {
      title: 'Live Chat',
      description: 'Chat with our support team in real-time during business hours',
      icon: MessageCircle,
      contact: 'Available in app',
      responseTime: 'Instant',
      availability: '9 AM - 6 PM PST',
      badge: 'Pro+ Only'
    },
    {
      title: 'Phone Support',
      description: 'Speak directly with our technical specialists for complex issues',
      icon: Phone,
      contact: '+1 (555) 123-4567',
      responseTime: 'Immediate',
      availability: 'Business Plan users',
      badge: 'Business Only'
    }
  ]

  const commonIssues = [
    {
      title: 'Account & Billing',
      issues: [
        'How do I upgrade my plan?',
        'Payment failed or declined',
        'Cancel my subscription',
        'Download invoice or receipt',
        'Change billing information'
      ]
    },
    {
      title: 'AI Tools & Features',
      issues: [
        'AI analysis not working properly',
        'Export to PDF failing',
        'Template not loading',
        'Slow response times',
        'Missing analysis results'
      ]
    },
    {
      title: 'Account Access',
      issues: [
        'Can\'t sign in to my account',
        'Forgot password',
        'Two-factor authentication issues',
        'Account locked or suspended',
        'Delete my account'
      ]
    }
  ]

  const systemStatus = [
    { service: 'AI Generation', status: 'operational', uptime: '99.9%' },
    { service: 'User Dashboard', status: 'operational', uptime: '99.8%' },
    { service: 'PDF Export', status: 'operational', uptime: '99.7%' },
    { service: 'Authentication', status: 'operational', uptime: '99.9%' },
    { service: 'Payment Processing', status: 'operational', uptime: '100%' }
  ]

  return (
    <>
      <Navbar />
      <main className="pt-16 min-h-screen bg-background">
        <div className="container mx-auto px-4 lg:px-8 py-12">
          {/* Hero Section */}
          <div className="text-center mb-16">
            <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-6">
              How can we <span className="bg-gradient-to-r from-brand to-brand-light bg-clip-text text-transparent">help</span> you?
            </h1>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto leading-relaxed">
              Get the support you need to succeed. Our team is here to help with any questions 
              or issues you might have.
            </p>
          </div>

          {/* Support Channels */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
            {supportChannels.map((channel, index) => {
              const IconComponent = channel.icon
              return (
                <Card key={index} className="p-8 text-center relative">
                  {channel.badge && (
                    <Badge className="absolute top-4 right-4 bg-brand text-brand-dark">
                      {channel.badge}
                    </Badge>
                  )}
                  <div className="w-16 h-16 bg-brand/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
                    <IconComponent className="w-8 h-8 text-brand" />
                  </div>
                  <h3 className="text-xl font-semibold text-foreground mb-2">{channel.title}</h3>
                  <p className="text-muted-foreground text-sm mb-4">{channel.description}</p>
                  
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Contact:</span>
                      <span className="font-medium">{channel.contact}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Response:</span>
                      <span className="font-medium">{channel.responseTime}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Available:</span>
                      <span className="font-medium">{channel.availability}</span>
                    </div>
                  </div>
                  
                  <Button className="w-full mt-6" disabled={channel.title === 'Live Chat' || channel.title === 'Phone Support'}>
                    Get Help
                  </Button>
                </Card>
              )
            })}
          </div>

          {/* Quick Help */}
          <div className="mb-16">
            <h2 className="text-2xl font-bold text-foreground mb-8 text-center">Common Issues</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {commonIssues.map((category, index) => (
                <Card key={index} className="p-6">
                  <h3 className="font-semibold text-foreground mb-4">{category.title}</h3>
                  <ul className="space-y-2">
                    {category.issues.map((issue, issueIndex) => (
                      <li key={issueIndex} className="text-muted-foreground text-sm hover:text-foreground cursor-pointer transition-colors">
                        • {issue}
                      </li>
                    ))}
                  </ul>
                </Card>
              ))}
            </div>
          </div>

          {/* System Status */}
          <div className="mb-16">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-2xl font-bold text-foreground">System Status</h2>
              <div className="flex items-center text-green-600">
                <CheckCircle className="w-5 h-5 mr-2" />
                All Systems Operational
              </div>
            </div>
            
            <Card className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
                {systemStatus.map((service, index) => (
                  <div key={index} className="text-center p-4 border border-border rounded-lg">
                    <div className="flex justify-center mb-2">
                      <CheckCircle className="w-5 h-5 text-green-600" />
                    </div>
                    <h4 className="font-medium text-foreground mb-1">{service.service}</h4>
                    <p className="text-xs text-muted-foreground mb-2">{service.uptime} uptime</p>
                    <Badge variant="outline" className="text-xs text-green-600 border-green-600">
                      Operational
                    </Badge>
                  </div>
                ))}
              </div>
            </Card>
          </div>

          {/* Contact Form */}
          <div className="max-w-2xl mx-auto">
            <Card className="p-8">
              <div className="text-center mb-8">
                <MessageCircle className="w-12 h-12 text-brand mx-auto mb-4" />
                <h2 className="text-2xl font-bold text-foreground mb-2">Send us a message</h2>
                <p className="text-muted-foreground">
                  Can't find what you're looking for? Drop us a line and we'll get back to you soon.
                </p>
              </div>

              <form className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">
                      Name
                    </label>
                    <input
                      type="text"
                      className="w-full px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand"
                      placeholder="Your name"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">
                      Email
                    </label>
                    <input
                      type="email"
                      className="w-full px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand"
                      placeholder="your@email.com"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    Subject
                  </label>
                  <select className="w-full px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand">
                    <option>General Question</option>
                    <option>Technical Issue</option>
                    <option>Billing Question</option>
                    <option>Feature Request</option>
                    <option>Bug Report</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    Message
                  </label>
                  <textarea
                    rows={4}
                    className="w-full px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand"
                    placeholder="Describe your question or issue in detail..."
                  ></textarea>
                </div>

                <Button className="w-full" disabled>
                  Send Message
                </Button>
              </form>
            </Card>
          </div>

          {/* Alternative Help */}
          <div className="text-center mt-16">
            <h3 className="text-lg font-semibold text-foreground mb-4">Looking for something else?</h3>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button variant="outline" asChild>
                <Link href="/docs">View Documentation</Link>
              </Button>
              <Button variant="outline" asChild>
                <Link href="/blog">Read Our Blog</Link>
              </Button>
              <Button variant="outline" asChild>
                <Link href="/pricing">See Pricing Plans</Link>
              </Button>
            </div>
          </div>

          {/* Coming Soon Notice */}
          <div className="text-center mt-12">
            <Card className="p-8 bg-yellow-50 border-yellow-200">
              <h3 className="text-lg font-semibold text-yellow-800 mb-2">Support Coming Soon!</h3>
              <p className="text-yellow-700">
                Our support system is currently under development. For now, you can reach us at{' '}
                <a href="mailto:support@valnix.com" className="text-yellow-800 underline">
                  support@valnix.com
                </a>
              </p>
            </Card>
          </div>
        </div>
      </main>
      <Footer />
    </>
  )
}
