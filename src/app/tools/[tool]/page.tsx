import { currentUser } from '@clerk/nextjs/server'
import { redirect, notFound } from 'next/navigation'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { AIToolInterface } from '@/components/tools/AIToolInterface'
import { UsageTracker } from '@/components/dashboard/UsageTracker'

const validTools = [
  'competitor-analysis',
  'idea-refiner', 
  'pitch-generator',
  'pitch-deck-builder',
  'market-validation',
  'plan-comparator'
]

export default async function ToolPage({ 
  params 
}: { 
  params: { tool: string } 
}) {
  const user = await currentUser()

  if (!user) {
    redirect('/auth/sign-in')
  }

  if (!validTools.includes(params.tool)) {
    notFound()
  }

  return (
    <>
      <Navbar />
      <main className="pt-16 min-h-screen bg-background">
        <div className="container mx-auto px-4 lg:px-8 py-12">
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
            <div className="lg:col-span-3">
              <AIToolInterface 
                toolName={params.tool}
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

export function generateStaticParams() {
  return validTools.map((tool) => ({
    tool,
  }))
}
