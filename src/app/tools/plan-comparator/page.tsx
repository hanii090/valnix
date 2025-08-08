'use client'

import { PlanComparatorTool } from '@/components/tools/plan-comparator/PlanComparatorTool'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Scale, ArrowLeft } from 'lucide-react'
import Link from 'next/link'

export default function PlanComparatorPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20">
      <div className="container mx-auto px-4 lg:px-8 py-12">
        <Link href="/dashboard">
          <Button variant="ghost" className="flex items-center space-x-2 text-muted-foreground hover:text-foreground mb-4">
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Dashboard</span>
          </Button>
        </Link>
        <Card className="p-4 bg-gradient-to-r from-muted/30 to-muted/10 border border-muted/30 mb-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-br from-pink-500 to-rose-500 rounded-lg flex items-center justify-center">
                <Scale className="w-5 h-5 text-white" />
              </div>
              <div>
                <h2 className="font-semibold text-lg">Plan Comparator</h2>
                <p className="text-sm text-muted-foreground">Compare strategies and choose the best path</p>
              </div>
            </div>
            <Badge variant="secondary">Strategy</Badge>
          </div>
        </Card>
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          <div className="lg:col-span-3">
            <PlanComparatorTool />
          </div>
        </div>
      </div>
    </div>
  )
}
