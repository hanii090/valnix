import { Check, Star, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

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
  return (
    <section id="pricing" className="py-24 bg-accent/5">
      <div className="container mx-auto px-4 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold text-foreground mb-4">
            Simple, Transparent Pricing
          </h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Choose the plan that&apos;s right for your business. All plans include our core AI business planning tools.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 max-w-7xl mx-auto">
          {plans.map((plan, index) => (
            <div
              key={index}
              className={`relative bg-card border rounded-2xl p-8 ${
                plan.popular 
                  ? 'border-brand shadow-lg scale-105' 
                  : 'border-border'
              }`}
            >
              {plan.popular && (
                <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                  <span className="bg-brand text-white px-4 py-1 rounded-full text-sm font-medium flex items-center">
                    <Star className="w-4 h-4 mr-1" />
                    Most Popular
                  </span>
                </div>
              )}

              <div className="text-center mb-8">
                <h3 className="text-2xl font-bold text-foreground mb-2">
                  {plan.name}
                </h3>
                <div className="mb-4">
                  <span className="text-4xl font-bold text-foreground">
                    {plan.price}
                  </span>
                  <span className="text-muted-foreground ml-2">
                    {plan.period}
                  </span>
                </div>
                <p className="text-muted-foreground">
                  {plan.description}
                </p>
              </div>

              <ul className="space-y-4 mb-8">
                {plan.features.map((feature, featureIndex) => (
                  <li key={featureIndex} className="flex items-start">
                    <Check className="w-5 h-5 text-brand flex-shrink-0 mt-0.5 mr-3" />
                    <span className="text-foreground">{feature}</span>
                  </li>
                ))}
              </ul>

              <Button 
                asChild 
                className={`w-full ${
                  plan.popular 
                    ? 'bg-brand hover:bg-brand/90' 
                    : 'bg-background border border-border text-foreground hover:bg-accent'
                }`}
              >
                <Link href={plan.href} className="flex items-center justify-center">
                  {plan.cta}
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Link>
              </Button>
            </div>
          ))}
        </div>

        <div className="text-center mt-12">
          <p className="text-muted-foreground mb-4">
            All plans include a 7-day money-back guarantee
          </p>
          <Link
            href="/pricing"
            className="inline-flex items-center text-brand hover:text-brand/80 font-medium"
          >
            View detailed pricing comparison →
          </Link>
        </div>
      </div>
    </section>
  );
}
