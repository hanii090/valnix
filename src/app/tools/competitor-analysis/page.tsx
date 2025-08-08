'use client'

import { CompetitorAnalysisTool } from '@/components/tools/competitor-analysis/CompetitorAnalysisTool'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { BarChart3, ArrowLeft } from 'lucide-react'
import Link from 'next/link'

import type { FC } from 'react'

const CompetitorAnalysisPage: FC = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20">
      <div className="container mx-auto px-4 lg:px-8 py-12">
        {/* Navigation */}
        <Link href="/dashboard">
          <Button variant="ghost" className="flex items-center space-x-2 text-muted-foreground hover:text-foreground mb-4">
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Dashboard</span>
          </Button>
        </Link>

        {/* Tool Header */}
        <Card className="p-4 bg-gradient-to-r from-muted/30 to-muted/10 border border-muted/30 mb-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-500 rounded-lg flex items-center justify-center">
                <BarChart3 className="w-5 h-5 text-white" />
              </div>
              <div>
                <h2 className="font-semibold text-lg">Competitor Analysis</h2>
                <p className="text-sm text-muted-foreground">AI-powered competitive intelligence tool</p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <Badge variant="secondary" className="flex items-center space-x-1">
                <span>Business Intelligence</span>
              </Badge>
            </div>
          </div>
        </Card>

        {/* Tool Interface */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          <div className="lg:col-span-3">
            <CompetitorAnalysisTool />
          </div>
          
          {/* Tips & Resources Sidebar */}
          <div className="space-y-6">
            <Card className="p-6">
              <h3 className="font-semibold text-lg mb-4">Analysis Tips</h3>
              <ul className="space-y-4">
                <li className="flex items-start space-x-3">
                  <div className="w-6 h-6 rounded-full bg-blue-100 dark:bg-blue-900/20 flex items-center justify-center mt-0.5">
                    <span className="text-blue-600 dark:text-blue-400 text-sm">1</span>
                  </div>
                  <div>
                    <p className="font-medium mb-1">List Direct Competitors</p>
                    <p className="text-sm text-muted-foreground">Include 3-5 main competitors in your market space</p>
                  </div>
                </li>
                <li className="flex items-start space-x-3">
                  <div className="w-6 h-6 rounded-full bg-blue-100 dark:bg-blue-900/20 flex items-center justify-center mt-0.5">
                    <span className="text-blue-600 dark:text-blue-400 text-sm">2</span>
                  </div>
                  <div>
                    <p className="font-medium mb-1">Describe Key Features</p>
                    <p className="text-sm text-muted-foreground">Detail their products, pricing, and target market</p>
                  </div>
                </li>
                <li className="flex items-start space-x-3">
                  <div className="w-6 h-6 rounded-full bg-blue-100 dark:bg-blue-900/20 flex items-center justify-center mt-0.5">
                    <span className="text-blue-600 dark:text-blue-400 text-sm">3</span>
                  </div>
                  <div>
                    <p className="font-medium mb-1">Note Market Position</p>
                    <p className="text-sm text-muted-foreground">Analyze their strengths and weaknesses</p>
                  </div>
                </li>
              </ul>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}

export default CompetitorAnalysisPage
