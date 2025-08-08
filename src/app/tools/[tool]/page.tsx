import { currentUser } from '@clerk/nextjs/server'
import { redirect, notFound } from 'next/navigation'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { TOOLS } from '@/lib/constants'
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
  // Get current authenticated user
  const user = await currentUser()

  // Proper auth handling with redirect URL to prevent double login
  if (!user) {
    const currentPath = `/tools/${(await params).tool}`
    redirect(`/auth/sign-in?redirect_url=${encodeURIComponent(currentPath)}`)
  }

  // Extract and validate tool parameter
  const { tool } = await params

  // Validate tool parameter
  if (!tool || typeof tool !== 'string') {
    console.error('Invalid tool param:', tool)
    redirect('/dashboard')
  }

  // Validate against known valid tools
  if (!validTools.includes(tool)) {
    console.error(`Tool not found: ${tool}`)
    notFound()
  }
  
  // Check if tool exists in TOOLS constant first, as it's more reliable
  const toolInfo = TOOLS.find(t => t.id === tool)
  if (!toolInfo) {
    console.error(`Tool not found in TOOLS constant: ${tool}`)
    return notFound()
  }
  
  // Optionally check if tool exists in AI_TOOLS configuration
  // but don't block rendering if it doesn't exist - client component will handle
  try {
    // Dynamic import of constants to avoid server/client mismatch
    const { AI_TOOLS } = await import('@/lib/openrouter')
    if (!AI_TOOLS[tool]) {
      console.warn(`Tool AI configuration missing: ${tool} - using fallbacks`)
    }
  } catch (error) {
    console.warn('Non-critical error checking AI tool config:', error)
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
