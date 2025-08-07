'use client'

import { SignIn } from '@clerk/nextjs'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { useSearchParams } from 'next/navigation'
import { useEffect, useState } from 'react'

export default function SignInPage() {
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
                Welcome Back
              </h1>
              <p className="text-muted-foreground">
                Sign in to continue building your business plan with AI
              </p>
            </div>
            
            <div className="w-full max-w-md">
              <SignIn 
                redirectUrl={redirectPath}
                afterSignInUrl={redirectPath}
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
          </div>
        </div>
      </main>
      <Footer />
    </>
  )
}
