'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ArrowRight, Lock } from 'lucide-react';
import Link from 'next/link';
import { useCardHoverAnimation } from '@/lib/gsap/animations';
import { PLAN_LIMITS, type ToolId } from '@/lib/constants';

// interface removed: use the ToolId-typed version below

// Determine the required plan for a tool
interface PlanLimitShape { allowedTools: readonly ToolId[] }
function getRequiredPlan(toolId: ToolId): 'Free' | 'Starter' | 'Pro' {
  const limits = PLAN_LIMITS as Record<string, PlanLimitShape>
  if (limits.free && limits.free.allowedTools.includes(toolId)) return 'Free'
  if (limits.starter && limits.starter.allowedTools.includes(toolId)) return 'Starter'
  return 'Pro'
}

interface ToolCardProps {
  id: ToolId
  name: string
  icon: string
  description: string
  shortDescription: string
}

export function ToolCard({ 
  id, 
  name, 
  icon, 
  description, 
  shortDescription
}: ToolCardProps) {
  const cardRef = useCardHoverAnimation();
  const requiredPlan = getRequiredPlan(id as ToolId);
  const isFree = requiredPlan === 'Free';

  return (
    <Card
      ref={cardRef}
      className="tool-card group relative overflow-hidden border border-white/10 bg-white/5 dark:bg-white/5 backdrop-blur-lg hover:border-brand/60 transition-colors duration-300 before:absolute before:inset-0 before:rounded-xl before:pointer-events-none before:border before:border-white/5"
    >
      <CardHeader>
        <div className="w-12 h-12 bg-gradient-to-br from-brand to-brand-light text-background rounded-xl flex items-center justify-center text-2xl mb-4 shadow-lg shadow-brand/20 ring-1 ring-white/20">
          {icon}
        </div>
        <div className="flex items-center justify-between mb-2">
          <CardTitle className="text-lg font-semibold text-foreground group-hover:text-brand transition-colors">
            {name}
          </CardTitle>
          {!isFree && (
            <Badge variant="outline" className="text-xs bg-white/10 backdrop-blur-sm border-white/20">
              {requiredPlan}
            </Badge>
          )}
        </div>
        <CardDescription className="text-muted-foreground">
          {shortDescription}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-muted-foreground mb-4 leading-relaxed">
          {description}
        </p>
        <Button 
          variant="ghost" 
          size="sm" 
          className="group/btn text-brand hover:text-brand-light p-0 h-auto font-medium"
          asChild
        >
          <Link href={isFree ? `/tools/${id}` : `/pricing?tool=${id}`}>
            {isFree ? (
              <>
                Try now
                <ArrowRight className="w-3 h-3 ml-1 group-hover/btn:translate-x-1 transition-transform" />
              </>
            ) : (
              <>
                <Lock className="w-3 h-3 mr-1" />
                Upgrade to access
              </>
            )}
          </Link>
        </Button>
      </CardContent>
    </Card>
  );
}
