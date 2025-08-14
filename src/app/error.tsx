'use client'

import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { AlertTriangle, Home, RefreshCw } from 'lucide-react'
import { useUser } from '@clerk/nextjs'

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  const { isSignedIn } = useUser()
  return (
    <main className="min-h-screen bg-background">
        <div className="container mx-auto px-4 lg:px-8 py-12">
          <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
            {/* Error Illustration */}
            <div className="mb-8">
              <div className="w-24 h-24 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <AlertTriangle className="w-12 h-12 text-red-600" />
              </div>
            </div>

            {/* Error Message */}
            <div className="max-w-md mx-auto mb-8">
              <h1 className="text-3xl font-bold text-foreground mb-4">
                Something went wrong!
              </h1>
              <p className="text-muted-foreground mb-6">
                We&apos;re sorry, but something unexpected happened. Please try again or go back to the dashboard.
              </p>
              {process.env.NODE_ENV === 'development' && (
                <div className="text-left bg-muted p-4 rounded-lg text-sm text-muted-foreground mt-4">
                  <strong>Error:</strong> {error.message}
                </div>
              )}
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-4">
              <Button size="lg" onClick={reset}>
                <RefreshCw className="w-4 h-4 mr-2" />
                Try Again
              </Button>
              
              <Button variant="outline" size="lg" asChild>
                <Link
                  href={isSignedIn ? '/dashboard' : '/'}
                  className="flex items-center gap-2"
                >
                  <Home className="w-4 h-4" />
                  {isSignedIn ? 'Go to Dashboard' : 'Go Home'}
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </main>
  )
}
