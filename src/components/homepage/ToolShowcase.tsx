'use client';

import { useRef, useEffect } from 'react';
import { ToolCard } from './ToolCard';
import { TOOLS } from '@/lib/constants';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

export function ToolShowcase() {
  const containerRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Register ScrollTrigger plugin
    gsap.registerPlugin(ScrollTrigger);
    
    // Create animation for the header
    gsap.fromTo(
      headerRef.current,
      { 
        opacity: 0, 
        y: 30
      },
      { 
        opacity: 1, 
        y: 0,
        duration: 1,
        scrollTrigger: {
          trigger: headerRef.current,
          start: 'top bottom-=100',
          toggleActions: 'play none none none'
        }
      }
    );
    
    // Create staggered animation for the tools
    const toolCards = gsap.utils.toArray('.tool-card');
    gsap.fromTo(
      toolCards,
      { 
        opacity: 0, 
        y: 50,
        scale: 0.9
      },
      { 
        opacity: 1, 
        y: 0,
        scale: 1,
        duration: 0.8,
        stagger: 0.15,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: containerRef.current,
          start: 'top bottom-=50',
          toggleActions: 'play none none none'
        }
      }
    );
    
    return () => {
      // Clean up ScrollTrigger instances
      ScrollTrigger.getAll().forEach(trigger => trigger.kill());
    };
  }, []);

  return (
    <section className="py-24 bg-background">
      <div className="container mx-auto px-4 lg:px-8">
        <div ref={headerRef} className="text-center mb-16">
          <h2 className="font-display heading-tight text-3xl md:text-4xl lg:text-5xl font-bold text-foreground mb-6">
            <span className="text-balance">
              <span className="bg-gradient-to-r from-brand to-brand-light bg-clip-text text-transparent">AI tools</span>
              {' '}to plan, validate, and grow your business
            </span>
          </h2>
          <div className="h-[2px] w-24 mx-auto bg-gradient-to-r from-brand to-brand-light rounded-full mb-4" />
          <p className="text-lg text-muted-foreground text-balance max-w-2xl mx-auto">
            From initial concept to investor pitch, our AI-powered tools help you create 
            professional business documents that drive results.
          </p>
        </div>

        <div ref={containerRef} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
          {TOOLS.map((tool) => (
            <ToolCard
              key={tool.id}
              toolId={tool.id}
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
