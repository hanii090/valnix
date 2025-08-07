'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ArrowRight, Lock } from 'lucide-react';
import Link from 'next/link';
import { useCardHoverAnimation } from '@/lib/gsap/animations';
import { PLAN_LIMITS, type ToolId } from '@/lib/constants';

interface ToolCardProps {
  id: string;
  name: string;
  icon: string;
  description: string;
  shortDescription: string;
}

// Determine the required plan for a tool
function getRequiredPlan(toolId: ToolId): 'Free' | 'Premium' | 'Pro' {
  if ((PLAN_LIMITS.free.allowedTools as readonly ToolId[]).includes(toolId)) {
    return 'Free'
  } else if ((PLAN_LIMITS.premium.allowedTools as readonly ToolId[]).includes(toolId)) {
    return 'Premium'  
  } else {
    return 'Pro'
  }
}

interface ToolCardProps {
  id: ToolId
  name: string
  icon: React.ElementType
  description: string
  shortDescription: string
  category: string
  color: {
    from: string
    to: string
  }
}

export function ToolCard({ 
  id, 
  name, 
  icon: Icon, 
  description, 
  shortDescription,
  category,
  color
}: ToolCardProps) {
  const cardRef = useCardHoverAnimation();
  const requiredPlan = getRequiredPlan(id as ToolId);
  const isFree = requiredPlan === 'Free';

  return (
    <Card
      ref={cardRef}
      className="tool-card group relative overflow-hidden bg-card/50 backdrop-blur-sm border border-border hover:border-brand/50 transition-colors duration-300"
    >
      <CardHeader>
        <div className="w-12 h-12 bg-gradient-to-br from-brand/20 to-brand-light/10 rounded-xl flex items-center justify-center text-2xl mb-4">
          {icon}
        </div>
        <div className="flex items-center justify-between mb-2">
          <CardTitle className="text-lg font-semibold text-foreground group-hover:text-brand transition-colors">
            {name}
          </CardTitle>
          {!isFree && (
            <Badge variant="outline" className="text-xs">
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
