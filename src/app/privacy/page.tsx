import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { Card } from '@/components/ui/card'
import { Shield, Eye, Lock, Users, Database, Gavel } from 'lucide-react'

export default function PrivacyPage() {
  const lastUpdated = "December 2024"

  return (
    <>
      <Navbar />
      <main className="pt-16 min-h-screen bg-background">
        <div className="container mx-auto px-4 lg:px-8 py-12">
          {/* Hero Section */}
          <div className="text-center mb-16">
            <div className="w-16 h-16 bg-brand/10 rounded-2xl flex items-center justify-center mx-auto mb-6">
              <Shield className="w-8 h-8 text-brand" />
            </div>
            <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-6">
              Privacy Policy
            </h1>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto leading-relaxed">
              Your privacy is important to us. This policy explains how we collect, 
              use, and protect your information when you use Valnix.
            </p>
            <p className="text-muted-foreground mt-4">Last updated: {lastUpdated}</p>
          </div>

          {/* Quick Overview */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
            <Card className="p-6 text-center">
              <Eye className="w-8 h-8 text-brand mx-auto mb-3" />
              <h3 className="font-semibold text-foreground mb-2">Transparency</h3>
              <p className="text-muted-foreground text-sm">
                We&apos;re clear about what data we collect and why
              </p>
            </Card>
            <Card className="p-6 text-center">
              <Lock className="w-8 h-8 text-brand mx-auto mb-3" />
              <h3 className="font-semibold text-foreground mb-2">Security</h3>
              <p className="text-muted-foreground text-sm">
                Your data is encrypted and securely stored
              </p>
            </Card>
            <Card className="p-6 text-center">
              <Users className="w-8 h-8 text-brand mx-auto mb-3" />
              <h3 className="font-semibold text-foreground mb-2">Control</h3>
              <p className="text-muted-foreground text-sm">
                You control your data and can delete it anytime
              </p>
            </Card>
          </div>

          {/* Main Content */}
          <div className="max-w-4xl mx-auto">
            <Card className="p-8 lg:p-12">
              <div className="prose prose-gray max-w-none">
                
                <h2 className="text-2xl font-bold text-foreground mb-6 flex items-center">
                  <Database className="w-6 h-6 mr-3 text-brand" />
                  Information We Collect
                </h2>
                
                <div className="space-y-4 mb-8">
                  <div>
                    <h3 className="text-lg font-semibold text-foreground mb-2">Account Information</h3>
                    <p className="text-muted-foreground">
                      When you create an account, we collect your name, email address, and password. 
                      This information is necessary to provide you with access to our services and 
                      communicate with you about your account.
                    </p>
                  </div>
                  
                  <div>
                    <h3 className="text-lg font-semibold text-foreground mb-2">Business Plan Content</h3>
                    <p className="text-muted-foreground">
                      We store the business plans, analyses, and content you create using our AI tools. 
                      This data is necessary to provide our services and improve our AI models. 
                      Your business plans remain private unless you explicitly choose to share them.
                    </p>
                  </div>
                  
                  <div>
                    <h3 className="text-lg font-semibold text-foreground mb-2">Usage Information</h3>
                    <p className="text-muted-foreground">
                      We automatically collect information about how you use our services, including 
                      pages visited, features used, time spent, and technical information like your 
                      IP address, browser type, and device information.
                    </p>
                  </div>
                  
                  <div>
                    <h3 className="text-lg font-semibold text-foreground mb-2">Payment Information</h3>
                    <p className="text-muted-foreground">
                      For paid subscriptions, we collect billing information through our payment 
                      processor (Stripe). We do not store your payment card details on our servers.
                    </p>
                  </div>
                </div>

                <h2 className="text-2xl font-bold text-foreground mb-6 flex items-center">
                  <Gavel className="w-6 h-6 mr-3 text-brand" />
                  How We Use Your Information
                </h2>
                
                <div className="space-y-4 mb-8">
                  <div>
                    <h3 className="text-lg font-semibold text-foreground mb-2">Service Provision</h3>
                    <ul className="text-muted-foreground space-y-1 ml-4">
                      <li>• Provide access to AI-powered business planning tools</li>
                      <li>• Generate personalized business analyses and recommendations</li>
                      <li>• Store and retrieve your business plans and content</li>
                      <li>• Process payments and manage subscriptions</li>
                    </ul>
                  </div>
                  
                  <div>
                    <h3 className="text-lg font-semibold text-foreground mb-2">Communication</h3>
                    <ul className="text-muted-foreground space-y-1 ml-4">
                      <li>• Send account-related notifications and updates</li>
                      <li>• Respond to support requests and inquiries</li>
                      <li>• Share product updates and new features (with consent)</li>
                    </ul>
                  </div>
                  
                  <div>
                    <h3 className="text-lg font-semibold text-foreground mb-2">Improvement</h3>
                    <ul className="text-muted-foreground space-y-1 ml-4">
                      <li>• Analyze usage patterns to improve our services</li>
                      <li>• Train and improve our AI models (using anonymized data)</li>
                      <li>• Fix bugs and enhance user experience</li>
                    </ul>
                  </div>
                </div>

                <h2 className="text-2xl font-bold text-foreground mb-6">Data Sharing and Disclosure</h2>
                <div className="space-y-4 mb-8">
                  <p className="text-muted-foreground">
                    We do not sell, rent, or trade your personal information to third parties. 
                    We may share your information only in the following limited circumstances:
                  </p>
                  <ul className="text-muted-foreground space-y-2 ml-4">
                    <li>• <strong>Service Providers:</strong> With trusted third-party services that help us operate our platform (like hosting, payment processing, and analytics)</li>
                    <li>• <strong>Legal Requirements:</strong> When required by law, court order, or to protect our rights and safety</li>
                    <li>• <strong>Business Transfers:</strong> In connection with a merger, acquisition, or sale of assets (with notice to users)</li>
                    <li>• <strong>Consent:</strong> When you explicitly consent to sharing your information</li>
                  </ul>
                </div>

                <h2 className="text-2xl font-bold text-foreground mb-6">Data Security</h2>
                <div className="space-y-4 mb-8">
                  <p className="text-muted-foreground">
                    We implement industry-standard security measures to protect your information:
                  </p>
                  <ul className="text-muted-foreground space-y-2 ml-4">
                    <li>• All data is encrypted in transit and at rest</li>
                    <li>• Regular security audits and vulnerability assessments</li>
                    <li>• Access controls and authentication requirements for our team</li>
                    <li>• Secure data centers with physical security measures</li>
                    <li>• Regular backups and disaster recovery procedures</li>
                  </ul>
                </div>

                <h2 className="text-2xl font-bold text-foreground mb-6">Your Rights and Choices</h2>
                <div className="space-y-4 mb-8">
                  <p className="text-muted-foreground">You have several rights regarding your personal information:</p>
                  <ul className="text-muted-foreground space-y-2 ml-4">
                    <li>• <strong>Access:</strong> Request a copy of your personal information</li>
                    <li>• <strong>Correction:</strong> Update or correct inaccurate information</li>
                    <li>• <strong>Deletion:</strong> Request deletion of your account and associated data</li>
                    <li>• <strong>Portability:</strong> Export your business plans and data</li>
                    <li>• <strong>Opt-out:</strong> Unsubscribe from marketing communications</li>
                  </ul>
                  <p className="text-muted-foreground mt-4">
                    To exercise these rights, please contact us at privacy@valnix.com.
                  </p>
                </div>

                <h2 className="text-2xl font-bold text-foreground mb-6">Cookies and Tracking</h2>
                <div className="space-y-4 mb-8">
                  <p className="text-muted-foreground">
                    We use cookies and similar technologies to improve your experience:
                  </p>
                  <ul className="text-muted-foreground space-y-2 ml-4">
                    <li>• <strong>Essential Cookies:</strong> Required for the website to function properly</li>
                    <li>• <strong>Analytics Cookies:</strong> Help us understand how you use our service</li>
                    <li>• <strong>Preference Cookies:</strong> Remember your settings and preferences</li>
                  </ul>
                  <p className="text-muted-foreground mt-4">
                    You can manage cookie preferences through your browser settings.
                  </p>
                </div>

                <h2 className="text-2xl font-bold text-foreground mb-6">Children&apos;s Privacy</h2>
                <div className="space-y-4 mb-8">
                  <p className="text-muted-foreground">
                    Valnix is not intended for children under 13 years of age. We do not knowingly 
                    collect personal information from children under 13. If you believe we have 
                    collected information from a child under 13, please contact us immediately.
                  </p>
                </div>

                <h2 className="text-2xl font-bold text-foreground mb-6">International Data Transfers</h2>
                <div className="space-y-4 mb-8">
                  <p className="text-muted-foreground">
                    Your information may be processed and stored in countries other than your own. 
                    We ensure that such transfers comply with applicable data protection laws and 
                    implement appropriate safeguards to protect your information.
                  </p>
                </div>

                <h2 className="text-2xl font-bold text-foreground mb-6">Changes to This Policy</h2>
                <div className="space-y-4 mb-8">
                  <p className="text-muted-foreground">
                    We may update this privacy policy from time to time. We will notify you of any 
                    material changes by posting the new policy on this page and updating the 
                    &quot;Last updated&quot; date. Your continued use of our services after such changes 
                    constitutes acceptance of the updated policy.
                  </p>
                </div>

                <h2 className="text-2xl font-bold text-foreground mb-6">Contact Us</h2>
                <div className="space-y-4">
                  <p className="text-muted-foreground">
                    If you have any questions about this privacy policy or our data practices, 
                    please contact us:
                  </p>
                  <div className="bg-muted/20 rounded-lg p-4">
                    <p className="text-muted-foreground">
                      <strong>Email:</strong> privacy@valnix.com<br />
                      <strong>Address:</strong> Valnix Inc., 123 Business Ave, San Francisco, CA 94103
                    </p>
                  </div>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </main>
      <Footer />
    </>
  )
}
