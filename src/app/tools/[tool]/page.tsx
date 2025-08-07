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
  params: Promise<{ tool: string }> 
}) {
  const user = await currentUser()

  if (!user) {
    redirect('/auth/sign-in')
  }

  const { tool } = await params

  // Validate tool
  if (!tool || typeof tool !== 'string') {
    console.error('Invalid tool param:', tool)
    redirect('/dashboard')
  }

  if (!validTools.includes(tool)) {
    console.error(`Tool not found: ${tool}`)
    notFound()
  }
  
  // Check if tool exists in AI_TOOLS configuration
  try {
    // Dynamic import of constants to avoid server/client mismatch
    const { AI_TOOLS } = await import('@/lib/openrouter')
    if (!AI_TOOLS[tool]) {
      console.error(`Tool configuration missing: ${tool}`)
      // Still render the page, the client component will handle this error
    }
  } catch (error) {
    console.error('Error checking tool config:', error)
  }

  return (
    <>
      <Navbar />
      <main className="pt-16 min-h-screen bg-background">
        <ToolPageClient toolName={tool} />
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
