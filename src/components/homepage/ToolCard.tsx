'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { useCardHoverAnimation } from '@/lib/gsap/animations';

interface ToolCardProps {
  id: string;
  name: string;
  icon: string;
  description: string;
  shortDescription: string;
}

export function ToolCard({ id, name, icon, description, shortDescription }: ToolCardProps) {
  const cardRef = useCardHoverAnimation();

  return (
    <Card
      ref={cardRef}
      className="tool-card group relative overflow-hidden bg-card/50 backdrop-blur-sm border border-border hover:border-brand/50 transition-colors duration-300"
    >
      <CardHeader>
        <div className="w-12 h-12 bg-gradient-to-br from-brand/20 to-brand-light/10 rounded-xl flex items-center justify-center text-2xl mb-4">
          {icon}
        </div>
        <CardTitle className="text-lg font-semibold text-foreground group-hover:text-brand transition-colors">
          {name}
        </CardTitle>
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
          <Link href={`/dashboard?tool=${id}`}>
            Try now
            <ArrowRight className="w-3 h-3 ml-1 group-hover/btn:translate-x-1 transition-transform" />
          </Link>
        </Button>
      </CardContent>
    </Card>
  );
}
