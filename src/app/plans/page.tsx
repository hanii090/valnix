import { Suspense } from 'react'
import PlansList from '@/components/gallery/PlansList'
import { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Startup Plan Gallery | Valnix',
  description: 'Explore AI-generated startup and business plans. Filter by category or tags and reuse templates.',
  openGraph: {
    title: 'Startup Plan Gallery | Valnix',
    description: 'Explore AI-generated startup and business plans.',
    type: 'website'
  }
}

export default function PlansPage() {
  return (
    <main className="min-h-screen bg-background">
      <div className="container mx-auto px-4 lg:px-8 py-12 space-y-10">
        <header className="text-center max-w-2xl mx-auto">
          <h1 className="text-4xl font-bold mb-4">Public Plan Gallery</h1>
          <p className="text-muted-foreground">Discover validated ideas and analyses published by the community. Use any template to jumpstart your own research.</p>
        </header>
        <Suspense fallback={<div className="text-center text-sm text-muted-foreground">Loading plans...</div>}>
          <PlansList />
        </Suspense>
      </div>
    </main>
  )
}
