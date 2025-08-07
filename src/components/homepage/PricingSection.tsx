'use client';

import { useEffect } from 'react';
import { Check, Star, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { useGSAPAnimation, useScrollAnimation } from '@/lib/gsap/animations';

const plans = [
  {
    name: 'Free',
    price: '£0',
    period: 'forever',
    description: 'Perfect for exploring AI business planning',
    features: [
      '5 AI generations per day',
      'All business planning tools',
      'PDF export',
      'Community support',
      'Basic templates'
    ],
    cta: 'Start Free',
    href: '/auth/sign-up',
    popular: false
  },
  {
    name: 'Starter',
    price: '£10',
    period: 'per month',
    description: 'Ideal for entrepreneurs and small startups',
    features: [
      '25 AI generations per day',
      'All business planning tools',
      'PDF export with branding',
      'Priority support',
      'Advanced templates',
      'Market research tools',
      'Financial projections'
    ],
    cta: 'Start 7-day trial',
    href: '/auth/sign-up',
    popular: true
  },
  {
    name: 'Pro',
    price: '£29',
    period: 'per month',
    description: 'Perfect for growing businesses and teams',
    features: [
      '100 AI generations per day',
      'All business planning tools',
      'Custom PDF branding',
      'Priority support',
      'Team collaboration (3 members)',
      'Advanced analytics',
      'Custom integrations',
      'Quarterly business reviews'
    ],
    cta: 'Start 7-day trial',
    href: '/auth/sign-up',
    popular: false
  },
  {
    name: 'Business',
    price: '£79',
    period: 'per month',
    description: 'For established businesses and consultants',
    features: [
      'Unlimited AI generations',
      'All business planning tools',
      'White-label solutions',
      'Dedicated support',
      'Unlimited team members',
      'API access',
      'Custom workflows',
      'Enterprise security',
      'Monthly business reviews'
    ],
    cta: 'Contact Sales',
    href: '/auth/sign-up',
    popular: false
  }
];

export function PricingSection() {
  const headerRef = useScrollAnimation('fadeIn', 0.1);
  const { staggerAnimation } = useGSAPAnimation();

  useEffect(() => {
    // Animate pricing cards with stagger
    const timer = setTimeout(() => {
      staggerAnimation('.pricing-card', 0.6, 0.15, 'scaleIn');
    }, 300);

    return () => clearTimeout(timer);
  }, [staggerAnimation]);

  return (
    <section id="pricing" className="py-24 bg-gradient-to-br from-background via-accent/5 to-background">
      <div className="container mx-auto px-4 lg:px-8">
        <div ref={headerRef} className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-foreground mb-6">
            <span className="text-balance">
              Simple,{' '}
              <span className="bg-gradient-to-r from-primary to-blue-500 bg-clip-text text-transparent">
                Transparent
              </span>{' '}
              Pricing
            </span>
          </h2>
          <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto text-balance leading-relaxed">
            Choose the plan that&apos;s right for your business. All plans include our core AI business planning tools.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 max-w-7xl mx-auto">
          {plans.map((plan, index) => (
            <div
              key={index}
              className={`pricing-card relative group bg-card/50 backdrop-blur-sm border rounded-2xl p-8 transition-all duration-300 transform hover:-translate-y-2 ${
                plan.popular 
                  ? 'border-brand shadow-xl ring-2 ring-brand/20 scale-105' 
                  : 'border-border hover:border-brand/30 hover:shadow-lg'
              }`}
            >
              {plan.popular && (
                <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                  <span className="bg-gradient-to-r from-brand to-brand-light text-white px-4 py-2 rounded-full text-sm font-medium flex items-center shadow-lg">
                    <Star className="w-4 h-4 mr-1 fill-white" />
                    Most Popular
                  </span>
                </div>
              )}

              <div className="text-center mb-8">
                <h3 className="text-2xl font-bold text-foreground mb-2 group-hover:text-brand transition-colors duration-300">
                  {plan.name}
                </h3>
                <div className="mb-4">
                  <span className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-brand to-brand-light bg-clip-text text-transparent">
                    {plan.price}
                  </span>
                  <span className="text-muted-foreground ml-2 text-sm">
                    {plan.period}
                  </span>
                </div>
                <p className="text-muted-foreground leading-relaxed">
                  {plan.description}
                </p>
              </div>

              <ul className="space-y-4 mb-8">
                {plan.features.map((feature, featureIndex) => (
                  <li key={featureIndex} className="flex items-start group/item">
                    <div className="w-5 h-5 bg-gradient-to-br from-brand to-brand-light rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 mr-3 group-hover/item:scale-110 transition-transform duration-300">
                      <Check className="w-3 h-3 text-white" />
                    </div>
                    <span className="text-foreground text-sm leading-relaxed">{feature}</span>
                  </li>
                ))}
              </ul>

              <Button 
                asChild 
                className={`w-full group/btn transition-all duration-300 ${
                  plan.popular 
                    ? 'bg-gradient-to-r from-brand to-brand-light hover:from-brand-light hover:to-brand text-white shadow-lg' 
                    : 'bg-background border border-border text-foreground hover:bg-gradient-to-r hover:from-brand hover:to-brand-light hover:text-white hover:border-transparent'
                }`}
              >
                <Link href={plan.href} className="flex items-center justify-center">
                  {plan.cta}
                  <ArrowRight className="w-4 h-4 ml-2 group-hover/btn:translate-x-1 transition-transform duration-300" />
                </Link>
              </Button>
            </div>
          ))}
        </div>

        <div className="text-center mt-16">
          <div className="inline-flex items-center px-6 py-3 bg-card/50 backdrop-blur-sm border border-border rounded-full mb-4">
            <Check className="w-5 h-5 text-brand mr-2" />
            <span className="text-muted-foreground">7-day money-back guarantee on all plans</span>
          </div>
          <div>
            <Link
              href="/pricing"
              className="inline-flex items-center text-brand hover:text-brand-light font-medium transition-colors duration-300 group"
            >
              View detailed pricing comparison
              <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform duration-300" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
