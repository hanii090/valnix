'use client';

import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ArrowRight, Lock, Sparkles, Rocket, Crown, Award, TrendingUp, Shield, Lightning, Target } from 'lucide-react'
import { PLANS, type PlanId } from '@/lib/plan'
import { type ToolId } from '@/lib/constants'

interface ToolCardProps {
  toolId: ToolId
  name: string
  description: string
  icon: string
  shortDescription: string
  currentPlan?: string
}

export function ToolCard({ toolId, name, description, icon, shortDescription, currentPlan = 'free' }: ToolCardProps) {
  const userPlan = currentPlan.toLowerCase() as PlanId
  const planDef = PLANS[userPlan]
  
  // Check if user can access this tool based on their plan
  const canAccess = planDef && planDef.quota.generationsPerDay > 0
  
  return (
    <Card className="group relative overflow-hidden border-0 bg-gradient-to-br from-card/80 to-card/40 backdrop-blur-sm hover:border-primary/30 transition-all duration-500 hover:shadow-2xl hover:-translate-y-2 rounded-3xl">
      <div className="p-8">
        {/* Header */}
        <div className="flex items-start justify-between mb-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-gradient-to-br from-primary/20 to-primary/10 rounded-2xl flex items-center justify-center shadow-lg group-hover:scale-110 group-hover:rotate-6 transition-all duration-300">
              <span className="text-3xl">{icon}</span>
            </div>
            <div>
              <h3 className="font-bold text-xl mb-2">{name}</h3>
              <p className="text-muted-foreground">{shortDescription}</p>
            </div>
          </div>
          {!canAccess && (
            <Badge variant="secondary" className="flex items-center gap-2 px-3 py-2 bg-gradient-to-r from-amber-500/20 to-amber-600/20 text-amber-700 border-amber-500/30">
              <Crown className="w-4 h-4" />
              Pro+
            </Badge>
          )}
        </div>

        {/* Description */}
        <p className="text-muted-foreground mb-4 leading-relaxed">
          {description}
        </p>

        {/* Plan Info */}
        <div className="mb-6 p-4 bg-gradient-to-r from-muted/30 to-muted/20 rounded-xl border border-muted/50">
          <div className="flex items-center gap-2 mb-2">
            <Shield className="w-4 h-4 text-primary" />
            <span className="text-sm font-semibold">Current Plan: {planDef?.name || 'Free'}</span>
          </div>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Lightning className="w-4 h-4" />
            <span>
              {planDef?.quota.generationsPerDay === Infinity 
                ? '∞ Unlimited generations per day' 
                : `${planDef?.quota.generationsPerDay || 0} generations per day`
              }
            </span>
          </div>
        </div>

        {/* Action */}
        <div className="flex items-center justify-between">
          <Button 
            variant={canAccess ? "default" : "outline"}
            className={`group-hover:scale-105 transition-all duration-300 ${
              canAccess 
                ? 'bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70 text-white border-0 shadow-lg hover:shadow-xl' 
                : 'bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white border-0 shadow-lg hover:shadow-xl'
            }`}
            onClick={() => {
              if (canAccess) {
                window.location.href = `/tools?tool=${toolId}`
              } else {
                window.location.href = '/pricing'
              }
            }}
          >
            {canAccess ? (
              <>
                <Target className="w-4 h-4 mr-2" />
                Start Using
              </>
            ) : (
              <>
                <Rocket className="w-4 h-4 mr-2" />
                Upgrade to Access
              </>
            )}
            <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
          </Button>
        </div>
        
        {/* Decorative Element */}
        <div className="w-full h-1 bg-gradient-to-r from-primary/20 to-primary/10 rounded-full mt-6 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
      </div>
    </Card>
  )
}
