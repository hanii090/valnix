import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { Card } from '@/components/ui/card'
import { Gavel, Shield, AlertCircle, CheckCircle, XCircle } from 'lucide-react'

export default function TermsPage() {
  const lastUpdated = "December 2024"

  return (
    <>
      <Navbar />
      <main className="pt-16 min-h-screen bg-background">
        <div className="container mx-auto px-4 lg:px-8 py-12">
          {/* Hero Section */}
          <div className="text-center mb-16">
            <div className="w-16 h-16 bg-brand/10 rounded-2xl flex items-center justify-center mx-auto mb-6">
              <Gavel className="w-8 h-8 text-brand" />
            </div>
            <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-6">
              Terms of Service
            </h1>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto leading-relaxed">
              These terms govern your use of Valnix and our AI-powered business planning services. 
              Please read them carefully.
            </p>
            <p className="text-muted-foreground mt-4">Last updated: {lastUpdated}</p>
          </div>

          {/* Quick Overview */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
            <Card className="p-6 text-center">
              <CheckCircle className="w-8 h-8 text-green-600 mx-auto mb-3" />
              <h3 className="font-semibold text-foreground mb-2">What You Can Do</h3>
              <p className="text-muted-foreground text-sm">
                Use our AI tools to create business plans and grow your company
              </p>
            </Card>
            <Card className="p-6 text-center">
              <XCircle className="w-8 h-8 text-red-600 mx-auto mb-3" />
              <h3 className="font-semibold text-foreground mb-2">What&apos;s Not Allowed</h3>
              <p className="text-muted-foreground text-sm">
                Misuse our services or violate intellectual property rights
              </p>
            </Card>
            <Card className="p-6 text-center">
              <Shield className="w-8 h-8 text-brand mx-auto mb-3" />
              <h3 className="font-semibold text-foreground mb-2">Our Commitment</h3>
              <p className="text-muted-foreground text-sm">
                Provide reliable services while respecting your rights
              </p>
            </Card>
          </div>

          {/* Main Content */}
          <div className="max-w-4xl mx-auto">
            <Card className="p-8 lg:p-12">
              <div className="prose prose-gray max-w-none">
                
                <h2 className="text-2xl font-bold text-foreground mb-6">1. Acceptance of Terms</h2>
                <div className="space-y-4 mb-8">
                  <p className="text-muted-foreground">
                    By accessing or using Valnix (&quot;Service&quot;), you agree to be bound by these Terms of Service 
                    (&quot;Terms&quot;). If you disagree with any part of these terms, you may not access the Service.
                  </p>
                  <p className="text-muted-foreground">
                    These Terms apply to all visitors, users, and others who access or use the Service.
                  </p>
                </div>

                <h2 className="text-2xl font-bold text-foreground mb-6">2. Description of Service</h2>
                <div className="space-y-4 mb-8">
                  <p className="text-muted-foreground">
                    Valnix is an AI-powered business planning platform that provides:
                  </p>
                  <ul className="text-muted-foreground space-y-2 ml-4">
                    <li>• AI-generated business analyses and recommendations</li>
                    <li>• Business plan creation and management tools</li>
                    <li>• Market research and competitive analysis tools</li>
                    <li>• Pitch generation and presentation tools</li>
                    <li>• Export and sharing capabilities</li>
                  </ul>
                </div>

                <h2 className="text-2xl font-bold text-foreground mb-6">3. User Accounts</h2>
                <div className="space-y-4 mb-8">
                  <div>
                    <h3 className="text-lg font-semibold text-foreground mb-2">Account Creation</h3>
                    <p className="text-muted-foreground">
                      You must provide accurate, complete, and current information when creating an account. 
                      You are responsible for safeguarding your account credentials and for all activities 
                      that occur under your account.
                    </p>
                  </div>
                  
                  <div>
                    <h3 className="text-lg font-semibold text-foreground mb-2">Account Security</h3>
                    <p className="text-muted-foreground">
                      You must immediately notify us of any unauthorized use of your account. We are not 
                      liable for any loss or damage arising from your failure to maintain account security.
                    </p>
                  </div>
                  
                  <div>
                    <h3 className="text-lg font-semibold text-foreground mb-2">Account Termination</h3>
                    <p className="text-muted-foreground">
                      We may terminate or suspend your account at any time for violations of these Terms 
                      or for any other reason at our sole discretion.
                    </p>
                  </div>
                </div>

                <h2 className="text-2xl font-bold text-foreground mb-6">4. Acceptable Use</h2>
                <div className="space-y-4 mb-8">
                  <div>
                    <h3 className="text-lg font-semibold text-foreground mb-2">Permitted Uses</h3>
                    <ul className="text-muted-foreground space-y-1 ml-4">
                      <li>• Create business plans for legitimate business purposes</li>
                      <li>• Use AI tools to generate business analyses and insights</li>
                      <li>• Export and share your content as permitted by your subscription</li>
                      <li>• Access customer support and documentation</li>
                    </ul>
                  </div>
                  
                  <div>
                    <h3 className="text-lg font-semibold text-foreground mb-2">Prohibited Uses</h3>
                    <ul className="text-muted-foreground space-y-1 ml-4">
                      <li>• Generate content that is illegal, harmful, or violates others&apos; rights</li>
                      <li>• Attempt to reverse engineer or copy our AI models</li>
                      <li>• Use the service to compete with or create a similar service</li>
                      <li>• Share your account credentials with others</li>
                      <li>• Circumvent usage limits or billing mechanisms</li>
                      <li>• Upload malicious code or attempt to hack the system</li>
                      <li>• Spam, harass, or abuse our support team</li>
                    </ul>
                  </div>
                </div>

                <h2 className="text-2xl font-bold text-foreground mb-6">5. Subscription and Billing</h2>
                <div className="space-y-4 mb-8">
                  <div>
                    <h3 className="text-lg font-semibold text-foreground mb-2">Subscription Plans</h3>
                    <p className="text-muted-foreground">
                      We offer various subscription plans with different features and usage limits. 
                      Current pricing and features are available on our pricing page.
                    </p>
                  </div>
                  
                  <div>
                    <h3 className="text-lg font-semibold text-foreground mb-2">Payment and Billing</h3>
                    <ul className="text-muted-foreground space-y-1 ml-4">
                      <li>• Subscriptions are billed in advance on a monthly or annual basis</li>
                      <li>• All fees are non-refundable except as required by law</li>
                      <li>• We may change pricing with 30 days&apos; notice</li>
                      <li>• Failed payments may result in service suspension</li>
                    </ul>
                  </div>
                  
                  <div>
                    <h3 className="text-lg font-semibold text-foreground mb-2">Cancellation</h3>
                    <p className="text-muted-foreground">
                      You may cancel your subscription at any time. Cancellation takes effect at the end 
                      of your current billing period. You will retain access to paid features until then.
                    </p>
                  </div>
                </div>

                <h2 className="text-2xl font-bold text-foreground mb-6">6. Intellectual Property</h2>
                <div className="space-y-4 mb-8">
                  <div>
                    <h3 className="text-lg font-semibold text-foreground mb-2">Your Content</h3>
                    <p className="text-muted-foreground">
                      You retain ownership of the business plans and content you create using our Service. 
                      By using our Service, you grant us a limited license to use your content to provide 
                      and improve our services.
                    </p>
                  </div>
                  
                  <div>
                    <h3 className="text-lg font-semibold text-foreground mb-2">Our Service</h3>
                    <p className="text-muted-foreground">
                      The Service, including all software, algorithms, and content, is owned by Valnix and 
                      protected by copyright, trademark, and other intellectual property laws.
                    </p>
                  </div>
                  
                  <div>
                    <h3 className="text-lg font-semibold text-foreground mb-2">AI-Generated Content</h3>
                    <p className="text-muted-foreground">
                      Content generated by our AI tools is provided to you under license. While you may use 
                      this content for your business purposes, you should review and verify all AI-generated 
                      content before relying on it.
                    </p>
                  </div>
                </div>

                <h2 className="text-2xl font-bold text-foreground mb-6">7. Privacy and Data</h2>
                <div className="space-y-4 mb-8">
                  <p className="text-muted-foreground">
                    Your privacy is important to us. Our Privacy Policy explains how we collect, use, 
                    and protect your information. By using our Service, you also agree to our Privacy Policy.
                  </p>
                  <p className="text-muted-foreground">
                    We may use your business content to improve our AI models, but only in anonymized form 
                    that cannot be traced back to you or your business.
                  </p>
                </div>

                <h2 className="text-2xl font-bold text-foreground mb-6">8. Disclaimers and Limitations</h2>
                <div className="space-y-4 mb-8">
                  <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
                    <div className="flex items-start">
                      <AlertCircle className="w-5 h-5 text-amber-600 mr-2 mt-0.5 flex-shrink-0" />
                      <div>
                        <h3 className="text-lg font-semibold text-amber-800 mb-2">Important Disclaimer</h3>
                        <p className="text-amber-700 text-sm">
                          Our AI tools provide suggestions and analysis based on available data and algorithms. 
                          This content should not be considered professional business, financial, or legal advice. 
                          Always consult qualified professionals before making important business decisions.
                        </p>
                      </div>
                    </div>
                  </div>
                  
                  <div>
                    <h3 className="text-lg font-semibold text-foreground mb-2">Service Availability</h3>
                    <p className="text-muted-foreground">
                      We strive to provide reliable service but do not guarantee 100% uptime. We may 
                      temporarily suspend the service for maintenance or updates.
                    </p>
                  </div>
                  
                  <div>
                    <h3 className="text-lg font-semibold text-foreground mb-2">Limitation of Liability</h3>
                    <p className="text-muted-foreground">
                      To the fullest extent permitted by law, Valnix shall not be liable for any indirect, 
                      incidental, special, or consequential damages arising from your use of the Service.
                    </p>
                  </div>
                </div>

                <h2 className="text-2xl font-bold text-foreground mb-6">9. Indemnification</h2>
                <div className="space-y-4 mb-8">
                  <p className="text-muted-foreground">
                    You agree to indemnify and hold harmless Valnix from any claims, damages, or expenses 
                    arising from your use of the Service, violation of these Terms, or infringement of 
                    third-party rights.
                  </p>
                </div>

                <h2 className="text-2xl font-bold text-foreground mb-6">10. Governing Law</h2>
                <div className="space-y-4 mb-8">
                  <p className="text-muted-foreground">
                    These Terms are governed by the laws of the State of California, United States, 
                    without regard to conflict of law principles. Any disputes shall be resolved in 
                    the courts of California.
                  </p>
                </div>

                <h2 className="text-2xl font-bold text-foreground mb-6">11. Changes to Terms</h2>
                <div className="space-y-4 mb-8">
                  <p className="text-muted-foreground">
                    We reserve the right to modify these Terms at any time. We will notify users of 
                    material changes via email or through the Service. Continued use of the Service 
                    after changes constitutes acceptance of the new Terms.
                  </p>
                </div>

                <h2 className="text-2xl font-bold text-foreground mb-6">12. Severability</h2>
                <div className="space-y-4 mb-8">
                  <p className="text-muted-foreground">
                    If any provision of these Terms is found to be unenforceable, the remaining 
                    provisions shall continue in full force and effect.
                  </p>
                </div>

                <h2 className="text-2xl font-bold text-foreground mb-6">13. Contact Information</h2>
                <div className="space-y-4">
                  <p className="text-muted-foreground">
                    If you have questions about these Terms, please contact us:
                  </p>
                  <div className="bg-muted/20 rounded-lg p-4">
                    <p className="text-muted-foreground">
                      <strong>Email:</strong> legal@valnix.com<br />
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
