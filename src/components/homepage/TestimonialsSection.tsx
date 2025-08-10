'use client'
import { Star, Quote } from 'lucide-react';
import { useEffect } from 'react';
import { useGSAPAnimation, useScrollAnimation } from '@/lib/gsap/animations';

const testimonials = [
  {
    name: 'Sarah Chen',
    role: 'CEO, TechFlow Solutions',
    rating: 5,
    content: 'Valnix helped us create a comprehensive business plan in just 2 hours. The AI insights were incredibly accurate and helped us secure our Series A funding.'
  },
  {
    name: 'Marcus Johnson',
    role: 'Founder, EcoVenture',
    
    rating: 5,
    content: 'The competitor analysis feature saved us weeks of research. The AI identified market opportunities we hadn\'t even considered. Absolutely game-changing.'
  },
  {
    name: 'Elena Rodriguez',
    role: 'Startup Consultant',
    
    rating: 5,
    content: 'As a consultant, I use Valnix for all my clients. The quality of the business plans is exceptional, and it allows me to focus on strategy rather than documentation.'
  },
  {
    name: 'David Kim',
    role: 'Co-founder, FinTech Innovations',
    
    rating: 5,
    content: 'The financial projections were spot-on and helped us understand our unit economics better. Investors were impressed with the depth of analysis.'
  },
  {
    name: 'Priya Patel',
    role: 'Product Manager, HealthTech',
    
    rating: 5,
    content: 'Valnix made it easy to pivot our business model. The AI quickly generated new market analysis and helped us identify our new target customers.'
  },
  {
    name: 'James Thompson',
    role: 'Small Business Owner',
    
    rating: 5,
    content: 'I was skeptical about AI-generated business plans, but Valnix exceeded my expectations. The insights were detailed and actionable.'
  }
];

export function TestimonialsSection() {
  const { staggerAnimation } = useGSAPAnimation();
  const headerRef = useScrollAnimation('fadeIn');

  useEffect(() => {
    staggerAnimation('.testimonial-card', 0.9, 0.12, 'slideUp');
  }, [staggerAnimation]);

  return (
    <section className="py-24 bg-accent/5">
      <div className="container mx-auto px-4 lg:px-8">
        <div ref={headerRef} className="text-center mb-16">
          <h2 className="font-display heading-tight text-4xl font-bold text-foreground mb-4">
            Trusted by Thousands of Entrepreneurs
          </h2>
          <div className="h-[2px] w-24 mx-auto bg-gradient-to-r from-brand to-brand-light rounded-full mb-4" />
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            See what our users say about their experience building successful businesses with Valnix.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {testimonials.map((testimonial, index) => (
            <div
              key={index}
              className="testimonial-card bg-card border border-border rounded-xl p-6 hover:shadow-lg transition-shadow"
            >
              <div className="flex items-center mb-4">
                {Array.from({ length: testimonial.rating }).map((_, i) => (
                  <Star key={i} className="w-4 h-4 text-brand fill-current" />
                ))}
              </div>
              
              <div className="relative mb-6">
                <Quote className="w-6 h-6 text-brand/30 absolute -top-2 -left-1" />
                <p className="text-foreground italic pl-4">
                  &ldquo;{testimonial.content}&rdquo;
                </p>
              </div>

              <div className="flex items-center">
                <div className="w-12 h-12 bg-gradient-to-br from-brand to-brand-light rounded-full flex items-center justify-center mr-4">
                  <span className="text-white font-semibold">
                    {testimonial.name.split(' ').map(n => n[0]).join('')}
                  </span>
                </div>
                <div>
                  <div className="font-semibold text-foreground">
                    {testimonial.name}
                  </div>
                  <div className="text-sm text-muted-foreground">
                    {testimonial.role}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="text-center mt-12">
          <div className="inline-flex items-center bg-card border border-border rounded-full px-6 py-3">
            <div className="flex items-center mr-4">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={i} className="w-4 h-4 text-brand fill-current" />
              ))}
            </div>
            <span className="text-foreground font-medium">
              4.9/5 from 1,000+ reviews
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
