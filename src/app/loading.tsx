import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { Loader2, Sparkles, Brain } from 'lucide-react'

export default function Loading() {
  return (
    <>
      <Navbar />
      <main className="pt-16 min-h-screen bg-background">
        <div className="container mx-auto px-4 lg:px-8 py-12">
          <div className="flex flex-col items-center justify-center min-h-[60vh]">
            {/* Animated Logo */}
            <div className="relative mb-8">
              <div className="w-32 h-32 bg-gradient-to-br from-brand to-brand-light rounded-full flex items-center justify-center animate-pulse">
                <Brain className="w-16 h-16 text-white" />
              </div>
              <div className="absolute -top-2 -right-2">
                <div className="w-8 h-8 bg-gradient-to-br from-brand-light to-brand rounded-full flex items-center justify-center animate-bounce">
                  <Sparkles className="w-4 h-4 text-white" />
                </div>
              </div>
            </div>

            {/* Loading Spinner */}
            <div className="flex items-center space-x-3 mb-6">
              <Loader2 className="w-6 h-6 text-brand animate-spin" />
              <h2 className="text-2xl font-bold text-foreground">Loading Valnix</h2>
            </div>

            {/* Loading Message */}
            <p className="text-muted-foreground text-center max-w-md mb-8">
              Preparing your AI-powered business planning workspace. This won&apos;t take long!
            </p>

            {/* Progress Indicator */}
            <div className="w-64 h-2 bg-muted rounded-full overflow-hidden">
              <div className="h-full bg-gradient-to-r from-brand to-brand-light rounded-full animate-pulse" 
                   style={{ width: '70%' }} />
            </div>

            {/* Fun Facts */}
            <div className="mt-12 text-center">
              <p className="text-sm text-muted-foreground italic">
                💡 Did you know? Our AI analyzes over 100 business frameworks to give you insights.
              </p>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  )
}
