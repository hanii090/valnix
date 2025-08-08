'use client'

import { MarketValidationTool } from '@/components/tools/market-validation/MarketValidationTool'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { TrendingUp, ArrowLeft } from 'lucide-react'
import Link from 'next/link'

import type { FC } from 'react'

const MarketValidationPage: FC = () => {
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
              <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-emerald-500 rounded-lg flex items-center justify-center">
                <TrendingUp className="w-5 h-5 text-white" />
              </div>
              <div>
                <h2 className="font-semibold text-lg">Market Validation</h2>
                <p className="text-sm text-muted-foreground">Validate your market opportunity</p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <Badge variant="secondary" className="flex items-center space-x-1">
                <span>Market Research</span>
              </Badge>
            </div>
          </div>
        </Card>

        {/* Tool Interface */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          <div className="lg:col-span-3">
            <MarketValidationTool />
          </div>
          
          {/* Tips & Resources Sidebar */}
          <div className="space-y-6">
            <Card className="p-6">
              <h3 className="font-semibold text-lg mb-4">Validation Tips</h3>
              <ul className="space-y-4">
                <li className="flex items-start space-x-3">
                  <div className="w-6 h-6 rounded-full bg-green-100 dark:bg-green-900/20 flex items-center justify-center mt-0.5">
                    <span className="text-green-600 dark:text-green-400 text-sm">1</span>
                  </div>
                  <div>
                    <p className="font-medium mb-1">Define Target Market</p>
                    <p className="text-sm text-muted-foreground">Clearly identify your ideal customer segments</p>
                  </div>
                </li>
                <li className="flex items-start space-x-3">
                  <div className="w-6 h-6 rounded-full bg-green-100 dark:bg-green-900/20 flex items-center justify-center mt-0.5">
                    <span className="text-green-600 dark:text-green-400 text-sm">2</span>
                  </div>
                  <div>
                    <p className="font-medium mb-1">Market Size</p>
                    <p className="text-sm text-muted-foreground">Estimate TAM, SAM, and SOM for your market</p>
                  </div>
                </li>
                <li className="flex items-start space-x-3">
                  <div className="w-6 h-6 rounded-full bg-green-100 dark:bg-green-900/20 flex items-center justify-center mt-0.5">
                    <span className="text-green-600 dark:text-green-400 text-sm">3</span>
                  </div>
                  <div>
                    <p className="font-medium mb-1">Problem Validation</p>
                    <p className="text-sm text-muted-foreground">Describe the key problems you&apos;re solving</p>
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

export default MarketValidationPage
