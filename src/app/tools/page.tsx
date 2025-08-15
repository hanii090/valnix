import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { History } from 'lucide-react'
import UsageHeaderClient from '../../components/tools/UsageHeaderClient'
import ToolsGridClient from '../../components/tools/ToolsGridClient'

export default function ToolsIndexPage() {
  return (
    <div className="container mx-auto px-4 lg:px-8 py-12 space-y-6">
  <UsageHeaderClient />
      <ToolsGridClient />
    </div>
  )
}

// Header moved to client component for dynamic usage stats

// Grid moved to client component file for usage gating logic
