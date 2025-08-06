'use client'

import { AIToolInterface } from '@/components/tools/AIToolInterface'
import { UsageTracker } from '@/components/dashboard/UsageTracker'

interface ToolPageClientProps {
  toolName: string
}

export function ToolPageClient({ toolName }: ToolPageClientProps) {
  const handleUpgradeClick = () => {
    window.location.href = '/billing'
  }

  return (
    <div className="container mx-auto px-4 lg:px-8 py-12">
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        <div className="lg:col-span-3">
          <AIToolInterface 
            toolName={toolName}
            onResult={(result) => {
              console.log('Analysis completed:', result)
            }}
          />
        </div>
        
        <div className="space-y-6">
          <UsageTracker onUpgradeClick={handleUpgradeClick} />
        </div>
      </div>
    </div>
  )
}
