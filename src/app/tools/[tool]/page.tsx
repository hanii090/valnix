import { currentUser } from '@clerk/nextjs/server'
import { redirect, notFound } from 'next/navigation'
import { TOOLS, type ToolId, type ToolInfo } from '@/lib/constants'
import type { Metadata } from 'next'
import { ToolPageClient } from '@/components/tools/ToolPageClient'
type Params = { tool: string }
import { checkToolAccess } from '@/lib/usage'

// Client component will render on the client; route-level loading.tsx provides a fallback

const validTools = [
  'competitor-analysis',
  'idea-refiner', 
  'pitch-generator',
  'pitch-deck-builder',
  'market-validation',
  'plan-comparator'
]

export default async function ToolPage({ params }: { params: Promise<Params> }) {
  // Get current authenticated user
  const user = await currentUser()

  // Proper auth handling with redirect URL to prevent double login
  if (!user) {
    const { tool: incomingTool } = await params
    const currentPath = `/tools/${incomingTool}`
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

  // Type assert as ToolId since we've validated it exists in validTools
  const toolId = tool as ToolId
  
  // Check if tool exists in TOOLS constant first, as it's more reliable
  const toolInfo = TOOLS.find(t => t.id === tool)
  if (!toolInfo) {
    console.error(`Tool not found in TOOLS constant: ${tool}`)
    return notFound()
  }

  // Gate access by plan
  const access = await checkToolAccess(user.id, tool as ToolId)
  if (!access.canAccess) {
    const currentPath = `/tools/${tool}`
    redirect(`/pricing?upgrade=1&redirect_url=${encodeURIComponent(currentPath)}`)
  }
  
  // Optionally check if tool exists in AI_TOOLS configuration
  // but don't block rendering if it doesn't exist - client component will handle
  try {
    // Dynamic import of constants to avoid server/client mismatch
    const { AI_TOOLS } = await import('@/lib/openrouter')
    if (!AI_TOOLS[toolId]) {
      console.warn(`Tool AI configuration missing: ${toolId} - using fallbacks`)
    }
  } catch (error) {
    console.warn('Non-critical error checking AI tool config:', error)
  }

  return (
    <main className="min-h-screen bg-background">
      <ToolPageClient toolName={toolId} />
    </main>
  )
}

// Note: We don't export generateStaticParams to keep params typed as a Promise<Params>

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { tool } = await params
  const info = TOOLS.find((t) => t.id === tool) as ToolInfo | undefined
  const titleFromParam = tool.split('-').map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')
  const baseTitle = info?.seoTitle ?? titleFromParam
  const titleBase = `${baseTitle} | Tools`
  const description = info?.seoDescription || 'AI tools for business planning.'
  const url = `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/tools/${tool}`
  return {
    title: `${titleBase} | Valnix`,
    description,
    openGraph: {
      title: titleBase,
      description,
      url,
      type: 'website',
      images: [`${url}/opengraph-image`],
    },
    twitter: {
      card: 'summary_large_image',
      title: titleBase,
      description,
      images: [`${url}/opengraph-image`],
    },
  }
}
