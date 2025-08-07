import { SearchableItem } from './hooks/useSearchAndFilter'

export interface ToolTemplate extends SearchableItem {
  id: string
  title: string
  description: string
  content: string
  category: 'startup' | 'saas' | 'ecommerce' | 'consulting' | 'restaurant' | 'tech'
  tags: string[]
}

export const TOOL_TEMPLATES: Record<string, ToolTemplate[]> = {
  'competitor-analysis': [
    {
      id: 'saas-startup',
      title: 'SaaS Startup',
      description: 'Analyze competitors for a new SaaS product',
      category: 'saas',
      tags: ['software', 'subscription', 'b2b'],
      content: `I'm building a project management SaaS tool called "TaskFlow" that helps remote teams organize and track their work more efficiently.

**Our Solution:**
- Real-time collaboration dashboard
- AI-powered task prioritization
- Integrated time tracking and reporting
- Custom workflow automation

**Target Market:**
- Small to medium businesses (10-100 employees)
- Remote and hybrid teams
- Companies struggling with project visibility

**Key Features:**
- Kanban boards with advanced filtering
- Team performance analytics
- Integration with Slack, GitHub, and other tools
- Mobile app for on-the-go updates

**Business Model:**
- Freemium with paid tiers starting at $10/user/month
- Enterprise plans with custom features

Please analyze our competitive landscape and identify our key differentiators.`
    },
    {
      id: 'ecommerce-fashion',
      title: 'E-commerce Fashion Brand',
      description: 'Competitive analysis for a sustainable fashion startup',
      category: 'ecommerce',
      tags: ['fashion', 'sustainability', 'retail'],
      content: `I'm launching "EcoStyle," a sustainable fashion brand that creates stylish clothing from recycled materials.

**Our Mission:**
Transform waste into fashionable, affordable clothing while educating consumers about sustainable fashion choices.

**Product Line:**
- Casual wear made from recycled plastic bottles
- Business attire from upcycled textiles
- Accessories from ocean plastic waste
- Price range: $30-150 per item

**Target Customers:**
- Environmentally conscious millennials and Gen Z
- Urban professionals aged 25-40
- Income range: $40k-80k annually

**Unique Features:**
- Complete transparency in supply chain
- Carbon-neutral shipping
- Take-back program for worn items
- Virtual try-on technology

**Sales Channels:**
- Direct-to-consumer website
- Pop-up stores in major cities
- Partnerships with eco-friendly retailers

Who are our main competitors and how can we position ourselves effectively?`
    },
    {
      id: 'fintech-app',
      title: 'FinTech Mobile App',
      description: 'Analysis for a personal finance management app',
      category: 'tech',
      tags: ['fintech', 'mobile', 'personal finance'],
      content: `I'm developing "MoneyWise," a personal finance app that helps young adults build better financial habits.

**Core Features:**
- Automatic expense categorization using AI
- Personalized budgeting recommendations
- Investment guidance for beginners
- Gamified savings challenges
- Credit score monitoring and improvement tips

**Target Audience:**
- Ages 18-35, primarily millennials and Gen Z
- College students and early career professionals
- People with limited financial literacy
- Users frustrated with complex banking apps

**Revenue Model:**
- Freemium app with basic budgeting tools
- Premium subscription ($9.99/month) for advanced features
- Affiliate commissions from recommended financial products
- In-app financial coaching services

**Key Differentiators:**
- Behavioral psychology-based approach
- Social features for accountability
- Integration with gig economy platforms
- Educational content library

**Technology:**
- Machine learning for spending pattern analysis
- Bank-level security and encryption
- Cross-platform mobile app (iOS/Android)

Please identify our main competitors and suggest positioning strategies.`
    }
  ],

  'idea-refiner': [
    {
      id: 'food-delivery-concept',
      title: 'Food Delivery Service',
      description: 'Refine a healthy meal delivery concept',
      category: 'restaurant',
      tags: ['food', 'delivery', 'health'],
      content: `I have an idea for a meal delivery service called "FreshFit" that delivers pre-portioned, healthy meals to busy professionals.

**Current Concept:**
People are too busy to cook healthy meals, so we'll deliver fresh, pre-prepared meals that can be cooked in under 15 minutes.

**Initial Thoughts:**
- Focus on organic, locally-sourced ingredients
- Meals designed by nutritionists
- Flexible subscription plans
- Eco-friendly packaging

**Target Market:**
Working professionals who want to eat healthy but don't have time to meal prep or shop for groceries.

**Challenges I'm Facing:**
- The market seems crowded with meal kit services
- Not sure how to differentiate from Blue Apron, HelloFresh, etc.
- Concerned about logistics and keeping food fresh
- Unsure about pricing strategy

**Questions:**
- Is there a specific niche I should focus on?
- What would make this stand out?
- How can I validate demand before investing heavily?

Please help me refine this concept and identify the best path forward.`
    },
    {
      id: 'productivity-tool',
      title: 'Productivity Tool',
      description: 'Refine a focus and productivity application idea',
      category: 'tech',
      tags: ['productivity', 'focus', 'wellness'],
      content: `I want to create "FocusFlow," a productivity app that helps people maintain deep focus in our distraction-heavy world.

**The Problem:**
People struggle to focus for extended periods due to constant notifications, social media, and mental fatigue. Traditional productivity apps focus on task management but ignore the cognitive aspects of focus.

**My Solution Ideas:**
- Pomodoro timer with brain-training games
- Ambient soundscapes designed for different types of work
- Integration with calendar apps to block focus time
- Analytics showing focus patterns and productivity trends
- Mindfulness exercises between work sessions

**Target Users:**
- Knowledge workers, developers, writers
- Students preparing for exams
- Anyone struggling with ADHD or focus issues
- Remote workers dealing with home distractions

**Current Concerns:**
- There are already many focus apps - how do I differentiate?
- Should I focus on B2B (teams) or B2C (individuals)?
- Not sure about the right monetization model
- Worried about user retention and building habits

**Vision:**
I want this to be more than just another timer app - it should actually help people improve their cognitive abilities over time.

Help me refine this idea and create a clearer value proposition.`
    }
  ],

  'pitch-generator': [
    {
      id: 'ai-tutoring-platform',
      title: 'AI Tutoring Platform',
      description: 'Create an investor pitch for an AI-powered education platform',
      category: 'tech',
      tags: ['ai', 'education', 'tutoring'],
      content: `I'm seeking Series A funding for "TutorAI," an AI-powered personalized tutoring platform.

**The Opportunity:**
The global online tutoring market is worth $8.5B and growing 15% annually. Traditional tutoring is expensive ($50-100/hour) and not scalable, while current online platforms lack personalization.

**Our Solution:**
TutorAI provides 1-on-1 AI tutoring that adapts to each student's learning style, pace, and knowledge gaps. Our AI tutor can teach any subject and provides instant feedback.

**Key Metrics:**
- 50,000 active students across 12 countries
- 85% improvement in test scores within 3 months
- $2.5M ARR with 15% monthly growth
- Net Promoter Score of 78

**Business Model:**
- B2C subscriptions: $29/month per student
- B2B partnerships with schools: $15/student/month
- Premium features and advanced analytics: $49/month

**Team:**
- CEO: Former VP of Product at Khan Academy
- CTO: AI researcher from Stanford, published 20+ papers
- VP Education: 15 years experience in curriculum design

**The Ask:**
Raising $12M to expand internationally, improve our AI models, and build partnerships with school districts.

**Use of Funds:**
- 40% Product development and AI research
- 30% Marketing and user acquisition
- 20% International expansion
- 10% Team scaling

Please create a compelling investor pitch that highlights our traction and market opportunity.`
    }
  ],

  'market-validation': [
    {
      id: 'pet-tech-startup',
      title: 'Pet Tech Startup',
      description: 'Validate market demand for a smart pet monitoring device',
      category: 'tech',
      tags: ['pets', 'iot', 'health'],
      content: `I'm developing "PetPal," a smart collar that monitors pet health and behavior using IoT sensors and AI.

**Product Concept:**
A lightweight collar with sensors that track:
- Activity levels and exercise patterns
- Heart rate and temperature
- Sleep quality and duration
- Location via GPS
- Unusual behavior patterns that might indicate health issues

**Key Features:**
- Real-time health alerts sent to owner's phone
- Veterinarian dashboard for remote monitoring
- Social features to connect with other pet owners
- Integration with pet insurance for discounts
- AI-powered health recommendations

**Target Market:**
- Pet owners aged 25-55 with disposable income
- Particularly dog and cat owners in urban areas
- People who travel frequently and worry about their pets
- Pet owners with elderly or chronically ill animals

**Initial Pricing:**
- Device: $149 one-time purchase
- Monthly subscription: $19.99 for premium features
- Veterinary monitoring: Additional $9.99/month

**Questions I Need Answered:**
- Is there real demand for this type of product?
- What price point would be most attractive?
- Which features are most important to pet owners?
- How do I compete with existing products like FitBark?
- What's the best go-to-market strategy?

Please help me validate this market opportunity and identify the best validation methods.`
    }
  ],

  'pitch-deck-builder': [
    {
      id: 'sustainable-packaging',
      title: 'Sustainable Packaging Startup',
      description: 'Build pitch deck for eco-friendly packaging company',
      category: 'startup',
      tags: ['sustainability', 'packaging', 'b2b'],
      content: `I need a comprehensive pitch deck for "EcoPack Solutions," a startup creating biodegradable packaging alternatives for e-commerce companies.

**Company Overview:**
EcoPack Solutions manufactures packaging materials from agricultural waste that biodegrade within 90 days, helping e-commerce companies reduce their environmental impact while maintaining product protection.

**The Problem:**
- E-commerce generates 165 billion packages annually
- Traditional packaging takes 400+ years to decompose
- Consumers increasingly demand sustainable options
- Regulatory pressure mounting globally

**Our Solution:**
- Biodegradable mailers made from mushroom mycelium
- Protective packaging from seaweed-based materials
- Custom designs that maintain brand aesthetics
- Cost-competitive with traditional options

**Market Size:**
- $350B global packaging market
- $50B sustainable packaging segment growing 8% annually
- E-commerce packaging: $25B TAM

**Business Model:**
- B2B sales to e-commerce companies
- Subscription model for regular orders
- Custom design services
- White-label manufacturing

**Competitive Advantages:**
- Patent-pending mycelium technology
- 30% cost reduction compared to competitors
- Faster biodegradation timeline
- Existing partnerships with major brands

**Financial Highlights:**
- $500K revenue in first year
- 200% growth rate
- Gross margins of 45%
- Break-even projected in 18 months

**Team:**
- CEO: Former VP at major packaging company
- CTO: PhD in Materials Science
- COO: 10 years in manufacturing operations

**The Ask:**
Seeking $3M Series A to scale manufacturing and expand customer base.

Please create a comprehensive pitch deck with all necessary slides.`
    }
  ],

  'plan-comparator': [
    {
      id: 'restaurant-expansion',
      title: 'Restaurant Expansion Strategy',
      description: 'Compare different expansion strategies for a restaurant chain',
      category: 'restaurant',
      tags: ['restaurant', 'expansion', 'franchising'],
      content: `I own "Urban Bites," a successful fast-casual restaurant with 3 locations, and I'm considering expansion strategies.

**Current Business:**
- 3 locations in downtown areas
- Average $800K revenue per location annually
- Healthy profit margins of 18%
- Strong brand recognition in local market
- Specialty: Gourmet bowls with fresh, local ingredients

**Expansion Options I'm Considering:**

**Option 1: Franchising Model**
- Sell franchise rights to other entrepreneurs
- Lower capital requirements from me
- Faster expansion potential
- Less control over quality and operations

**Option 2: Company-Owned Expansion**
- Open 2-3 new locations per year
- Full control over operations and quality
- Higher capital requirements
- Slower but more controlled growth

**Option 3: Ghost Kitchen Network**
- Delivery-only locations with lower overhead
- Partner with existing commercial kitchens
- Focus on online ordering and delivery apps
- Test new markets with lower risk

**Option 4: Food Truck Fleet**
- Mobile locations for events and catering
- Lower startup costs per unit
- Flexibility to test different areas
- Seasonal revenue fluctuations

**Key Considerations:**
- Available capital: $500K for expansion
- Goal: Double revenue within 3 years
- Maintaining food quality and brand standards
- Team capacity for managing growth

Please analyze these options and help me choose the best expansion strategy.`
    }
  ]
}

export function getTemplatesForTool(toolName: string): ToolTemplate[] {
  return TOOL_TEMPLATES[toolName] || []
}

export function getTemplateById(toolName: string, templateId: string): ToolTemplate | null {
  const templates = getTemplatesForTool(toolName)
  return templates.find(t => t.id === templateId) || null
}
