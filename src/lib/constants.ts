// Valnix App Constants

// Define tool IDs as a union type
export type ToolId = 'competitor-analysis' | 'idea-refiner' | 'pitch-generator' | 'pitch-deck-builder' | 'market-validation' | 'plan-comparator';

export const BRAND_COLORS = {
  primary: '#F7A400',
  light: '#FFCC70',
  dark: '#0C0C0F',
} as const;

// Canonical plan limits (server + client). Use dailyLimit consistently (was dailyGenerations).
// Updated plan tiers: free, pro, plus (replaces legacy: free, starter, pro)
// Backward compatibility: Anywhere persisting legacy 'Starter' will be normalized to 'Pro'.
// Spec tiers: Free (3), Starter (50), Pro (200). All tools available; gating via daily limit.
export const PLAN_LIMITS = {
  free: {
    name: 'Free',
    price: 0,
    dailyLimit: 3,
    toolsAccess: 6,
    features: ['3 AI generations/day', 'Access to all tools (usage limited)', 'Community support'],
    allowedTools: ['competitor-analysis','idea-refiner','pitch-generator','pitch-deck-builder','market-validation','plan-comparator']
  },
  starter: {
    name: 'Starter',
    price: 9.99,
    dailyLimit: 50,
    toolsAccess: 6,
    features: ['50 AI generations/day', 'All tools', 'PDF export', 'Priority queue'],
    allowedTools: ['competitor-analysis','idea-refiner','pitch-generator','pitch-deck-builder','market-validation','plan-comparator']
  },
  pro: {
    name: 'Pro',
    price: 17.99,
    dailyLimit: 200,
    toolsAccess: 6,
    features: ['200 AI generations/day', 'All tools', 'Advanced exports', 'Priority support'],
    allowedTools: ['competitor-analysis','idea-refiner','pitch-generator','pitch-deck-builder','market-validation','plan-comparator']
  }
} as const;

export const TOOLS = [
  {
    id: 'competitor-analysis',
    name: 'Competitor Analysis',
    icon: '🔍',
    description: 'Research and analyze your competition to find your competitive advantage',
    shortDescription: 'Research competitors',
  // Optional SEO overrides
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

export const TESTIMONIALS = [
  {
    name: 'Sarah Chen',
    role: 'Founder, TechStart',
    content: 'Valnix helped me create a comprehensive business plan that secured $2M in Series A funding. The AI insights were incredibly valuable.',
    avatar: '/testimonials/sarah.jpg',
  },
  {
    name: 'Michael Rodriguez',
    role: 'CEO, GrowthCo',
    content: 'The market analysis tool saved me weeks of research. The data quality and insights are on par with expensive consulting firms.',
    avatar: '/testimonials/michael.jpg',
  },
  {
    name: 'Emily Johnson',
    role: 'Co-founder, InnovateLab',
    content: 'Building financial projections used to take forever. Now I can generate accurate forecasts in minutes, not days.',
    avatar: '/testimonials/emily.jpg',
  },
] as const;

export const FAQ_ITEMS = [
  {
    question: 'How accurate are the AI-generated business plans?',
    answer: 'Our AI models are trained on thousands of successful business plans and real market data. While they provide excellent starting points and insights, we always recommend reviewing and customizing the output for your specific situation.',
  },
  {
    question: 'Can I export my business plans?',
    answer: 'Yes! All paid plans include PDF export functionality. You can also copy content as markdown or plain text for use in other applications.',
  },
  {
    question: 'What kind of support do you offer?',
    answer: 'Free users get community support through our forums. Paid users receive email support with response times based on their plan level. Business plan users get dedicated account management.',
  },
  {
    question: 'Do you offer team collaboration features?',
    answer: 'Yes, Pro and Business plans include team collaboration features, allowing multiple team members to work on business plans together with version control and commenting.',
  },
  {
    question: 'How does billing work?',
    answer: 'We offer monthly and annual billing options. Annual plans come with a 20% discount. You can upgrade, downgrade, or cancel at any time.',
  },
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
} as const;

// Usage limits mapping for easy access
// Deprecated: DAILY_LIMITS & TOOL_ACCESS_LIMITS replaced by PLAN_LIMITS; kept removed to avoid drift.

// Tool categories for organization and access control
export const TOOL_CATEGORIES = {
  basic: ['competitor-analysis', 'idea-refiner'],
  intermediate: ['pitch-generator', 'market-validation'], 
  advanced: ['pitch-deck-builder', 'plan-comparator'],
} as const;
