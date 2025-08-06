'use client'

import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { Home, ArrowLeft, Search } from 'lucide-react'

export default function NotFound() {
  return (
    <>
      <Navbar />
      <main className="pt-16 min-h-screen bg-background">
        <div className="container mx-auto px-4 lg:px-8 py-12">
          <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
            {/* 404 Illustration */}
            <div className="mb-8">
              <div className="text-8xl font-bold text-muted-foreground/20 mb-4">
                404
              </div>
              <div className="w-24 h-24 bg-gradient-to-br from-brand to-brand-light rounded-full flex items-center justify-center mx-auto mb-6">
                <Search className="w-12 h-12 text-white" />
              </div>
            </div>

            {/* Error Message */}
            <div className="max-w-md mx-auto mb-8">
              <h1 className="text-3xl font-bold text-foreground mb-4">
                Page Not Found
              </h1>
              <p className="text-muted-foreground mb-6">
                Sorry, we couldn&apos;t find the page you&apos;re looking for. 
                The page might have been moved, deleted, or the URL might be incorrect.
              </p>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-4">
              <Button asChild size="lg">
                <Link href="/dashboard" className="flex items-center gap-2">
                  <Home className="w-4 h-4" />
                  Go to Dashboard
                </Link>
              </Button>
              
              <Button variant="outline" size="lg" onClick={() => window.history.back()}>
                <ArrowLeft className="w-4 h-4 mr-2" />
                Go Back
              </Button>
            </div>

            {/* Quick Links */}
            <div className="mt-12 w-full max-w-lg">
              <h3 className="text-lg font-semibold text-foreground mb-4">
                Popular Pages
              </h3>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <Link 
                  href="/dashboard" 
                  className="text-muted-foreground hover:text-foreground transition-colors"
                >
                  Dashboard
                </Link>
                <Link 
                  href="/tools/competitor-analysis" 
                  className="text-muted-foreground hover:text-foreground transition-colors"
                >
                  AI Tools
                </Link>
                <Link 
                  href="/plan-gallery" 
                  className="text-muted-foreground hover:text-foreground transition-colors"
                >
                  Plan Gallery
                </Link>
                <Link 
                  href="/pricing" 
                  className="text-muted-foreground hover:text-foreground transition-colors"
                >
                  Pricing
                </Link>
                <Link 
                  href="/account" 
                  className="text-muted-foreground hover:text-foreground transition-colors"
                >
                  Account Settings
                </Link>
                <Link 
                  href="/billing" 
                  className="text-muted-foreground hover:text-foreground transition-colors"
                >
                  Billing
                </Link>
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  )
}
