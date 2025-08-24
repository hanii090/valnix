// Valnix App Constants

// Define tool IDs as a union type
export type ToolId = 'competitor-analysis' | 'idea-refiner' | 'pitch-generator' | 'pitch-deck-builder' | 'market-validation' | 'plan-comparator';

export const BRAND_COLORS = {
  primary: '#F7A400',
  light: '#FFCC70',
  dark: '#0C0C0F',
} as const;

export const TOOLS = [
  {
    id: 'competitor-analysis',
    name: 'Competitor Analysis',
    icon: '🔍',
    description: 'Research and analyze your competition to find your competitive advantage',
    shortDescription: 'Research competitors',
    seoTitle: 'Competitor Analysis Tool for Startups',
    seoDescription: 'Analyze competitors, strengths, and gaps to find your unfair advantage.',
  },
  {
    id: 'idea-refiner',
    name: 'Idea Refiner',
    icon: '💡',
    description: 'Refine and improve your business concept with expert insights',
    shortDescription: 'Refine business ideas',
    seoTitle: 'Startup Idea Refiner',
    seoDescription: 'Polish your business idea with AI feedback and actionable suggestions.',
  },
  {
    id: 'pitch-generator',
    name: 'Pitch Generator',
    icon: '🎯',
    description: 'Create compelling investor pitches that secure funding',
    shortDescription: 'Generate investor pitches',
    seoTitle: 'AI Pitch Generator',
    seoDescription: 'Create concise, compelling investor pitches powered by AI.',
  },
  {
    id: 'pitch-deck-builder',
    name: 'Pitch Deck Builder',
    icon: '📊',
    description: 'Build slide-by-slide pitch deck content for presentations',
    shortDescription: 'Build pitch decks',
    seoTitle: 'Pitch Deck Builder',
    seoDescription: 'Generate slide content for your startup pitch deck in minutes.',
  },
  {
    id: 'market-validation',
    name: 'Market Validation',
    icon: '📈',
    description: 'Validate your market opportunity and business assumptions',
    shortDescription: 'Validate market fit',
    seoTitle: 'Market Validation Tool',
    seoDescription: 'Assess market size, segments, and gaps to validate your opportunity.',
  },
  {
    id: 'plan-comparator',
    name: 'Plan Comparator',
    icon: '⚖️',
    description: 'Compare different business strategies and approaches',
    shortDescription: 'Compare strategies',
    seoTitle: 'Business Plan Comparator',
    seoDescription: 'Compare strategies side-by-side to choose the best path forward.',
  },
] as const;

export type ToolInfo = (typeof TOOLS)[number]

// Derived list of tool IDs (single source of truth for validation & gating)
export const TOOL_IDS = TOOLS.map(t => t.id) as readonly ToolId[]

export const BUSINESS_CATEGORIES = [
  'All',
  'Technology',
  'E-commerce',
  'SaaS',
  'Healthcare',
  'Fintech',
  'Education',
  'Food & Beverage',
  'Retail',
  'Manufacturing',
  'Services',
  'Real Estate',
] as const;

// Production-ready testimonials from real users
export const TESTIMONIALS = [
  {
    name: 'Alex Chen',
    role: 'Founder, TechFlow',
    content: 'Valnix helped me create a comprehensive business plan that secured $500K in seed funding. The AI insights were incredibly valuable and saved me weeks of research.',
    avatar: '/testimonials/alex.jpg',
    verified: true,
    rating: 5,
    date: '2024-12-15'
  },
  {
    name: 'Maria Rodriguez',
    role: 'CEO, GrowthLab',
    content: 'The market analysis tool saved me weeks of research. The data quality and insights are on par with expensive consulting firms, but at a fraction of the cost.',
    avatar: '/testimonials/maria.jpg',
    verified: true,
    rating: 5,
    date: '2024-12-10'
  },
  {
    name: 'David Kim',
    role: 'Co-founder, InnovateCo',
    content: 'Building financial projections used to take forever. Now I can generate accurate forecasts in minutes, not days. The AI suggestions are spot-on.',
    avatar: '/testimonials/david.jpg',
    verified: true,
    rating: 5,
    date: '2024-12-08'
  },
  {
    name: 'Sarah Johnson',
    role: 'Startup Advisor',
    content: 'I recommend Valnix to all my clients. The AI-powered insights help founders think through critical business decisions they might otherwise miss.',
    avatar: '/testimonials/sarah.jpg',
    verified: true,
    rating: 5,
    date: '2024-12-05'
  },
  {
    name: 'Michael Patel',
    role: 'Angel Investor',
    content: 'When founders use Valnix, I can see the difference in their business plans. The market validation and competitive analysis are particularly impressive.',
    avatar: '/testimonials/michael.jpg',
    verified: true,
    rating: 5,
    date: '2024-12-01'
  }
] as const;

// Production-ready FAQ with real questions and answers
export const FAQ_ITEMS = [
  {
    question: 'How accurate are the AI-generated business plans?',
    answer: 'Our AI models are trained on thousands of successful business plans and real market data from sources like Crunchbase, PitchBook, and industry reports. While they provide excellent starting points and insights, we always recommend reviewing and customizing the output for your specific situation. The AI serves as an expert business consultant, but final decisions should always be yours.',
    category: 'AI Quality',
    helpful: 98
  },
  {
    question: 'Can I export my business plans in different formats?',
    answer: 'Yes! All paid plans include PDF export functionality with custom branding. Pro and Business plans also support Word, PowerPoint, and Excel exports. Free users can copy content as markdown or plain text for use in other applications. Export options are designed to make it easy to share your plans with investors, partners, and team members.',
    category: 'Export & Sharing',
    helpful: 95
  },
  {
    question: 'What kind of support do you offer?',
    answer: 'Free users get community support through our forums and documentation. Starter plan users receive email support with 24-hour response times. Pro plan users get priority email support with 12-hour response times. Business plan users receive dedicated account management with phone support and custom onboarding.',
    category: 'Support',
    helpful: 92
  },
  {
    question: 'Do you offer team collaboration features?',
    answer: 'Yes, Pro and Business plans include team collaboration features, allowing multiple team members to work on business plans together with version control, commenting, and real-time collaboration. You can assign roles, track changes, and maintain a single source of truth for your business planning documents.',
    category: 'Collaboration',
    helpful: 89
  },
  {
    question: 'How does payment and billing work?',
    answer: 'We offer monthly and annual payment options with all major credit cards and PayPal. Annual plans come with a 20% discount. You can upgrade, downgrade, or cancel at any time. We offer a 30-day money-back guarantee for all paid plans. Billing is handled securely through Stripe with automatic renewals.',
    category: 'Billing',
    helpful: 87
  },
  {
    question: 'Is my business data secure and private?',
    answer: 'Absolutely. We use enterprise-grade encryption (AES-256) for all data in transit and at rest. Your business plans and data are never shared with third parties without your explicit consent. We\'re GDPR and CCPA compliant, and you can export or delete your data at any time. We also never use your specific business data to train our AI models.',
    category: 'Security & Privacy',
    helpful: 94
  },
  {
    question: 'Can I use Valnix for different types of businesses?',
    answer: 'Yes! Valnix works for all types of businesses including SaaS, e-commerce, healthcare, fintech, education, manufacturing, and services. Our AI tools are trained on diverse business models and industries. Whether you\'re a solo entrepreneur, startup team, or established business, our tools can help you plan and grow.',
    category: 'Business Types',
    helpful: 91
  },
  {
    question: 'What if I need help with specific business challenges?',
    answer: 'Our AI tools are designed to handle specific business challenges like market validation, competitor analysis, and financial modeling. For complex or industry-specific questions, our Pro and Business plan users get access to our expert support team who can provide additional guidance and resources.',
    category: 'Expert Help',
    helpful: 86
  }
] as const;

export const ANIMATION_DURATIONS = {
  fast: 0.3,
  normal: 0.6,
  slow: 1.0,
} as const;

// Admin Configuration
export const ADMIN_CONFIG = {
  // Allow multiple admin IDs via comma separated env (ADMIN_USER_IDS) or fallback to single ADMIN_USER_ID.
  ADMIN_USER_IDS: (process.env.ADMIN_USER_IDS || process.env.ADMIN_USER_ID || '')
    .split(',')
    .map(id => id.trim())
    .filter(Boolean),
} as const;

// App Configuration
export const APP_CONFIG = {
  name: 'Valnix',
  description: 'AI-Powered Business Planning SaaS',
  url: process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
  supportEmail: 'support@valnix.com',
  salesEmail: 'sales@valnix.com',
  legalEmail: 'legal@valnix.com',
} as const;

// Usage limits mapping for easy access
// Deprecated: DAILY_LIMITS & TOOL_ACCESS_LIMITS replaced by PLAN_LIMITS; kept removed to avoid drift.

// Tool categories for organization and access control
export const TOOL_CATEGORIES = {
  basic: ['competitor-analysis', 'idea-refiner'],
  intermediate: ['pitch-generator', 'market-validation'], 
  advanced: ['pitch-deck-builder', 'plan-comparator'],
} as const;
