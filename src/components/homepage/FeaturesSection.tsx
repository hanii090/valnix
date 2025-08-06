import { 
  TrendingUp, 
  Target, 
  Users, 
  FileText, 
  BarChart3, 
  Shield,
  Zap,
  Globe,
  CheckCircle 
} from 'lucide-react';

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
  return (
    <section id="features" className="py-24 bg-background">
      <div className="container mx-auto px-4 lg:px-8">
        {/* Main Features */}
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold text-foreground mb-4">
            Everything You Need to Build a Winning Business Plan
          </h2>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            From idea validation to investor presentations, Valnix provides all the tools and insights you need to turn your business vision into reality.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-24">
          {features.map((feature, index) => (
            <div
              key={index}
              className="bg-card border border-border rounded-xl p-8 hover:shadow-lg transition-shadow"
            >
              <div className="w-12 h-12 bg-brand/10 rounded-lg flex items-center justify-center mb-6">
                <feature.icon className="w-6 h-6 text-brand" />
              </div>
              <h3 className="text-xl font-semibold text-foreground mb-4">
                {feature.title}
              </h3>
              <p className="text-muted-foreground leading-relaxed">
                {feature.description}
              </p>
            </div>
          ))}
        </div>

        {/* Benefits Section */}
        <div className="bg-accent/5 rounded-3xl p-8 lg:p-12">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <h3 className="text-3xl font-bold text-foreground mb-6">
                Why Choose Valnix?
              </h3>
              <p className="text-lg text-muted-foreground mb-8">
                Join thousands of entrepreneurs who have successfully launched their businesses with Valnix AI-powered planning tools.
              </p>
              
              <ul className="space-y-4">
                {benefits.map((benefit, index) => (
                  <li key={index} className="flex items-center">
                    <CheckCircle className="w-5 h-5 text-brand mr-3 flex-shrink-0" />
                    <span className="text-foreground font-medium">{benefit}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="relative">
              <div className="bg-gradient-to-br from-brand/20 to-brand-light/20 rounded-2xl p-8">
                <div className="grid grid-cols-2 gap-6">
                  <div className="text-center">
                    <div className="text-3xl font-bold text-brand mb-2">10K+</div>
                    <div className="text-sm text-muted-foreground">Business Plans Created</div>
                  </div>
                  <div className="text-center">
                    <div className="text-3xl font-bold text-brand mb-2">85%</div>
                    <div className="text-sm text-muted-foreground">Success Rate</div>
                  </div>
                  <div className="text-center">
                    <div className="text-3xl font-bold text-brand mb-2">100+</div>
                    <div className="text-sm text-muted-foreground">Hours Saved</div>
                  </div>
                  <div className="text-center">
                    <div className="text-3xl font-bold text-brand mb-2">50+</div>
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
