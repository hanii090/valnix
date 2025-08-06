'use client';

import { useEffect } from 'react';
import { ToolCard } from './ToolCard';
import { TOOLS } from '@/lib/constants';
import { useGSAPAnimation } from '@/lib/gsap/animations';

export function ToolShowcase() {
  const { staggerAnimation } = useGSAPAnimation();

  useEffect(() => {
    // Animate tool cards on mount
    staggerAnimation('.tool-card', 0.6, 0.2, 'fadeIn');
  }, [staggerAnimation]);

  return (
    <section className="py-24 bg-background">
      <div className="container mx-auto px-4 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-foreground mb-6">
            <span className="text-balance">
              Everything you need to{' '}
              <span className="bg-gradient-to-r from-brand to-brand-light bg-clip-text text-transparent">
                build
              </span>{' '}
              and grow
            </span>
          </h2>
          <p className="text-lg text-muted-foreground text-balance max-w-2xl mx-auto">
            From initial concept to investor pitch, our AI-powered tools help you create 
            professional business documents that drive results.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
          {TOOLS.map((tool) => (
            <ToolCard
              key={tool.id}
              id={tool.id}
              name={tool.name}
              icon={tool.icon}
              description={tool.description}
              shortDescription={tool.shortDescription}
            />
          ))}
        </div>

        <div className="text-center mt-16">
          <p className="text-muted-foreground mb-6">
            Ready to get started? Create your first business plan today.
          </p>
        </div>
      </div>
    </section>
  );
}
