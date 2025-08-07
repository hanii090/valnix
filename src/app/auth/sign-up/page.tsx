'use client'

import { SignUp } from '@clerk/nextjs'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { useSearchParams } from 'next/navigation'
import { useEffect, useState } from 'react'

export default function SignUpPage() {
  const searchParams = useSearchParams()
  const [redirectPath, setRedirectPath] = useState('/dashboard')
  
  useEffect(() => {
    // Get the redirect_url from URL query parameters
    const redirectUrl = searchParams.get('redirect_url')
    if (redirectUrl) {
      // Validate redirect URL (make sure it's internal)
      if (redirectUrl.startsWith('/') && !redirectUrl.startsWith('//')) {
        setRedirectPath(redirectUrl)
        console.log('Will redirect to:', redirectUrl)
      } else {
        console.warn('Invalid redirect URL detected:', redirectUrl)
      }
    }
  }, [searchParams])

  return (
    <>
      <Navbar />
      <main className="pt-16 min-h-screen bg-background">
        <div className="container mx-auto px-4 lg:px-8 py-12">
          <div className="flex flex-col items-center justify-center">
            <div className="text-center mb-8">
              <h1 className="text-4xl font-bold text-foreground mb-4">
                Start Your Business Journey
              </h1>
              <p className="text-muted-foreground">
                Create your free account and get 5 AI generations to start building your business plan
              </p>
            </div>
            
            <div className="w-full max-w-md">
              <SignUp 
                redirectUrl={redirectPath}
                afterSignUpUrl={redirectPath}
                appearance={{
                  elements: {
                    rootBox: "mx-auto",
                    card: "bg-card border border-border shadow-lg",
                    headerTitle: "text-foreground",
                    headerSubtitle: "text-muted-foreground",
                    socialButtonsBlockButton: "bg-background border-border text-foreground hover:bg-accent",
                    formButtonPrimary: "bg-brand hover:bg-brand/90 text-white",
                    formFieldInput: "bg-background border-border text-foreground",
                    formFieldLabel: "text-foreground",
                    footerActionLink: "text-brand hover:text-brand/80",
                  }
                }}
              />
            </div>
            
            <div className="mt-8 bg-card border border-border rounded-xl p-6 max-w-md w-full">
              <h3 className="text-lg font-semibold text-foreground mb-3">
                What you get for free:
              </h3>
              <ul className="space-y-2 text-muted-foreground">
                <li className="flex items-center">
                  <span className="w-2 h-2 bg-brand rounded-full mr-3"></span>
                  5 AI generations per day
                </li>
                <li className="flex items-center">
                  <span className="w-2 h-2 bg-brand rounded-full mr-3"></span>
                  Access to all business planning tools
                </li>
                <li className="flex items-center">
                  <span className="w-2 h-2 bg-brand rounded-full mr-3"></span>
                  PDF export capability
                </li>
                <li className="flex items-center">
                  <span className="w-2 h-2 bg-brand rounded-full mr-3"></span>
                  Community support
                </li>
              </ul>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
