'use client';

import { useEffect } from 'react';
import { 
  TrendingUp, 
  Target, 
  Users, 
  FileText, 
  BarChart3, 
  Shield,
  CheckCircle 
} from 'lucide-react';
import { useGSAPAnimation, useScrollAnimation } from '@/lib/gsap/animations';

const features = [
  {
    icon: TrendingUp,
    title: 'AI-Powered Market Analysis',
    description: 'Get comprehensive market insights, competitor analysis, and industry trends powered by advanced AI algorithms.'
  },
  {
    icon: Target,
    title: 'Strategic Planning Tools',
    description: 'Create detailed business strategies with SWOT analysis, market positioning, and growth planning tools.'
  },
  {
    icon: FileText,
    title: 'Professional Business Plans',
    description: 'Generate investor-ready business plans with financial projections, market research, and executive summaries.'
  },
  {
    icon: BarChart3,
    title: 'Financial Modeling',
    description: 'Build accurate financial models with revenue projections, cost analysis, and funding requirements.'
  },
  {
    icon: Users,
    title: 'Team Collaboration',
    description: 'Work together with your team on business plans, share insights, and track progress in real-time.'
  },
  {
    icon: Shield,
    title: 'Enterprise Security',
    description: 'Your business data is protected with enterprise-grade security, encryption, and privacy controls.'
  }
];

const benefits = [
  'Save 100+ hours on business plan creation',
  'Get professional investor-ready documents',
  'Access real-time market data and insights',
  'Reduce planning costs by up to 90%',
  'Launch faster with validated business models',
  'Increase funding success rates'
];

export function FeaturesSection() {
  const headerRef = useScrollAnimation('fadeIn', 0.1);
  const { staggerAnimation } = useGSAPAnimation();

  useEffect(() => {
    // Enhanced animation with improved timing
    const timer = setTimeout(() => {
      staggerAnimation('.feature-card', 0.8, 0.12, 'scaleIn');
    }, 300);

    return () => clearTimeout(timer);
  }, [staggerAnimation]);

  return (
    <section id="features" className="py-24 bg-gradient-to-br from-background via-accent/5 to-background">
      <div className="container mx-auto px-4 lg:px-8">
        {/* Main Features */}
        <div ref={headerRef} className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-foreground mb-6">
            <span className="text-balance">
              Everything You Need to{' '}
              <span className="bg-gradient-to-r from-primary to-blue-500 bg-clip-text text-transparent">
                Build
              </span>{' '}
              a Winning Business Plan
            </span>
          </h2>
          <p className="text-lg md:text-xl text-muted-foreground max-w-3xl mx-auto text-balance leading-relaxed">
            From idea validation to investor presentations, Valnix provides all the tools and insights you need to turn your business vision into reality.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-24">
          {features.map((feature, index) => (
            <div
              key={index}
              className="feature-card group bg-card/50 backdrop-blur-sm border border-border hover:border-primary/50 rounded-2xl p-8 hover:shadow-xl transition-all duration-300 hover-lift"
            >
              <div className="w-14 h-14 bg-gradient-to-br from-primary/20 to-blue-500/10 rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                <feature.icon className="w-7 h-7 text-primary" />
              </div>
              <h3 className="text-xl font-semibold text-foreground mb-4 group-hover:text-primary transition-colors duration-300">
                {feature.title}
              </h3>
              <p className="text-muted-foreground leading-relaxed">
                {feature.description}
              </p>
            </div>
          ))}
        </div>

        {/* Benefits Section */}
        <div className="bg-gradient-to-br from-card/60 to-accent/10 backdrop-blur-sm rounded-3xl border border-border p-8 lg:p-12">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <h3 className="text-3xl md:text-4xl font-bold text-foreground mb-6">
                <span className="text-balance">
                  Why Choose{' '}
                  <span className="bg-gradient-to-r from-primary to-blue-500 bg-clip-text text-transparent">
                    Valnix
                  </span>
                  ?
                </span>
              </h3>
              <p className="text-lg text-muted-foreground mb-8 leading-relaxed">
                Join thousands of entrepreneurs who have successfully launched their businesses with Valnix AI-powered planning tools.
              </p>
              
              <ul className="space-y-4">
                {benefits.map((benefit, index) => (
                  <li key={index} className="flex items-center group">
                    <div className="w-6 h-6 bg-gradient-to-br from-primary to-blue-500 rounded-full flex items-center justify-center mr-4 flex-shrink-0 group-hover:scale-110 transition-transform duration-300">
                      <CheckCircle className="w-4 h-4 text-white" />
                    </div>
                    <span className="text-foreground font-medium">{benefit}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="relative">
              <div className="bg-gradient-to-br from-primary/10 via-blue-500/5 to-transparent rounded-2xl p-8 border border-primary/20">
                <div className="grid grid-cols-2 gap-6">
                  <div className="text-center group hover:scale-105 transition-transform duration-300">
                    <div className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-primary to-blue-500 bg-clip-text text-transparent mb-2">10K+</div>
                    <div className="text-sm text-muted-foreground">Business Plans Created</div>
                  </div>
                  <div className="text-center group hover:scale-105 transition-transform duration-300">
                    <div className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-primary to-blue-500 bg-clip-text text-transparent mb-2">85%</div>
                    <div className="text-sm text-muted-foreground">Success Rate</div>
                  </div>
                  <div className="text-center group hover:scale-105 transition-transform duration-300">
                    <div className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-primary to-blue-500 bg-clip-text text-transparent mb-2">100+</div>
                    <div className="text-sm text-muted-foreground">Hours Saved</div>
                  </div>
                  <div className="text-center group hover:scale-105 transition-transform duration-300">
                    <div className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-primary to-blue-500 bg-clip-text text-transparent mb-2">50+</div>
                    <div className="text-sm text-muted-foreground">Countries</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
