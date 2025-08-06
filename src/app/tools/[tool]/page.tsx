import { currentUser } from '@clerk/nextjs/server'
import { redirect, notFound } from 'next/navigation'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { ToolPageClient } from '@/components/tools/ToolPageClient'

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
        <ToolPageClient toolName={params.tool} />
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
