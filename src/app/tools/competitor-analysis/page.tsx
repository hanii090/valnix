import { currentUser } from '@clerk/nextjs/server'
import { redirect } from 'next/navigation'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { AIToolInterface } from '@/components/tools/AIToolInterface'
import { UsageTracker } from '@/components/dashboard/UsageTracker'

export default async function CompetitorAnalysisPage() {
  const user = await currentUser()

  if (!user) {
    redirect('/auth/sign-in')
  }

  return (
    <>
      <Navbar />
      <main className="pt-16 min-h-screen bg-background">
        <div className="container mx-auto px-4 lg:px-8 py-12">
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
            <div className="lg:col-span-3">
              <AIToolInterface 
                toolName="competitor-analysis"
                onResult={(result) => {
                  console.log('Analysis completed:', result)
                }}
              />
            </div>
            
            <div className="space-y-6">
              <UsageTracker onUpgradeClick={() => window.location.href = '/pricing'} />
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  )
}
