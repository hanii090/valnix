/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from 'next/server'
import { TOOLS } from './constants'
import { supabase } from './supabase'

// OpenRouter API configuration
const OPENROUTER_API_URL = 'https://openrouter.ai/api/v1/chat/completions'
const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY

// Validate API key configuration
if (!OPENROUTER_API_KEY) {
  console.error('OPENROUTER_API_KEY environment variable is missing')
}

// Function to handle streaming AI responses
export async function streamingResponse(prompt: string, toolId: string, options: any = {}, userId: string) {
  try {
    const toolConfig = AI_TOOLS[toolId]
    
    if (!toolConfig) {
      return NextResponse.json({ error: 'Invalid tool ID' }, { status: 400 })
    }
    
    const { systemPrompt, userPromptTemplate, model } = toolConfig
    
    // Format user prompt with template
    const formattedUserPrompt = userPromptTemplate.replace('{userInput}', prompt)

    // Build messages for OpenRouter API
    const messages = [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: formattedUserPrompt }
    ]

    // Stream the response
    const stream = await fetch(OPENROUTER_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
        'HTTP-Referer': 'https://valnix.app',
        'X-Title': 'Valnix AI Platform'
      },
      body: JSON.stringify({
        model: model || 'anthropic/claude-3.5-sonnet',
        messages,
        stream: true,
        max_tokens: options.maxTokens || 4000,
        temperature: options.temperature || 0.7
      }),
    })

    if (!stream.ok) {
      const error = await stream.json()
      console.error('OpenRouter API error:', error)
      return NextResponse.json(
        { error: 'AI provider error', details: error }, 
        { status: stream.status }
      )
    }

    // Create a transform stream to save the complete response
    let completeResponse = ''
    
    // Return the stream to the client
    const { readable, writable } = new TransformStream()
    const writer = writable.getWriter()
    
    // Process the stream from OpenRouter
    const reader = stream.body?.getReader()
    if (!reader) {
      return NextResponse.json({ error: 'Stream reader could not be created' }, { status: 500 })
    }
    
    // Process and forward the stream
    processStream(reader, writer, (chunk: string) => {
      completeResponse += chunk
    }).then(async () => {
      try {
        // Save the complete response to the database
        const tool = TOOLS.find(t => t.id === toolId)
        
        await supabase.from('analysis').insert({
          user_id: userId,
          tool_name: tool?.name || toolId,
          inputs: { prompt },
          markdown_output: completeResponse,
          raw_json: { prompt, options }
        })
      } catch (error) {
        console.error('Error saving analysis to database:', error)
      }
    }).catch(error => {
      console.error('Stream processing error:', error)
    })
    
    return new NextResponse(readable, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive'
      }
    })
  } catch (error) {
    console.error('Error in streamingResponse:', error)
    return NextResponse.json(
      { error: 'Failed to stream AI response' }, 
      { status: 500 }
    )
  }
}

// Helper function to process streaming response
async function processStream(
  reader: ReadableStreamDefaultReader<Uint8Array>,
  writer: WritableStreamDefaultWriter<Uint8Array>,
  onChunk: (chunk: string) => void
): Promise<void> {
  const decoder = new TextDecoder()
  const encoder = new TextEncoder()
  
  try {
    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      
      const chunk = decoder.decode(value, { stream: true })
      
      // Process SSE format
      const lines = chunk.split('\n')
      let textChunk = ''
      
      for (const line of lines) {
        if (line.startsWith('data:')) {
          const data = line.slice(5).trim()
          if (data === '[DONE]') continue
          
          try {
            const parsed = JSON.parse(data)
            const content = parsed.choices?.[0]?.delta?.content || ''
            if (content) {
              textChunk += content
              onChunk(content)
            }
          } catch (err) {
            console.warn('Error parsing SSE data:', err)
            // Ignore malformed chunk and continue
          }
        }
      }
      
      if (textChunk) {
        writer.write(encoder.encode(textChunk))
      }
    }
  } finally {
    writer.close()
  }
}

export interface AIToolConfig {
  name: string
  systemPrompt: string
  userPromptTemplate: string
  model: string
}

export const AI_TOOLS: Record<string, AIToolConfig> = {
  'business-plan': {
    name: 'Business Plan',
    model: 'anthropic/claude-3.5-sonnet',
    systemPrompt: `You are a veteran startup operator and business planning expert. Produce complete, structured business plans with clear, actionable recommendations and realistic financial thinking. Keep language clear and practical.`,
    userPromptTemplate: `# Tool: Business Plan Generator
## Business Idea:
{userInput}

## Instructions:
Create a thorough business plan in Markdown with the following sections and depth:

### Executive Summary
- One-paragraph overview
- Target customer and core problem
- High-level solution and differentiation

### Market Analysis
- Target market definition and personas
- Market size (TAM/SAM/SOM) with assumptions
- Trends and dynamics that matter
- Competitive landscape (top 5) and positioning

### Product & Solution
- Core jobs-to-be-done and features
- Value proposition and differentiation
- Roadmap phases (MVP, V1, V2)

### Go-To-Market Strategy
- Primary acquisition channels and why
- Messaging and positioning themes
- Sales motion (PLG, self-serve, outbound, partnerships)

### Business Model
- Pricing strategy and packaging
- Revenue streams
- Key unit economics variables to watch

### Operations
- Team roles and gaps
- Key processes (support, success, analytics)
- Tooling stack suggestions

### Financial Overview (estimates)
- Startup costs and ongoing monthly costs
- 3-year revenue projections with simple assumptions
- Break-even thinking and major cost drivers

### Risks & Mitigations
- Top risks and practical mitigation steps

### Recommendations & Next Steps
- Top 5 priorities for the next 90 days
- KPIs to track

---
Return well-structured, skimmable Markdown with clear lists and tables where helpful.`
  },
  'competitor-analysis': {
    name: 'Competitor Analysis',
    model: 'anthropic/claude-3.5-sonnet',
    systemPrompt: `You are an expert business analyst and competitive intelligence specialist with over 15 years of experience helping startups and enterprises understand their competitive landscape. Your analysis should be thorough, actionable, and strategic.`,
    userPromptTemplate: `# Comprehensive Competitor Analysis

## Business Idea:
{userInput}

## Instructions:
Conduct a comprehensive competitive landscape analysis. Structure your response in well-formatted Markdown with the following sections:

### 🔍 Executive Summary
- Brief overview of the competitive landscape
- Key market insights in 2-3 bullet points
- Primary competitive threats and opportunities

### 🏢 Direct Competitors (Top 5-7)
For each competitor, provide:
- **Company Name** (with estimated founding year)
- **Brief Description** (1-2 sentences)
- **Market Position** (market leader, challenger, niche player)
- **Key Strengths** (2-3 points)
- **Potential Weaknesses** (2-3 points)
- **Estimated Revenue/Funding** (if publicly available)

### 🔄 Indirect Competitors & Alternatives
- List 3-5 indirect competitors or alternative solutions
- Brief explanation of how they solve similar problems differently

### 📊 Competitive Positioning Matrix

| Competitor | Market Share | Price Point | Feature Completeness | Customer Satisfaction | Innovation Level |
|------------|--------------|-------------|---------------------|---------------------|------------------|
| [Competitor 1] | High/Med/Low | High/Med/Low | High/Med/Low | High/Med/Low | High/Med/Low |
| [Competitor 2] | High/Med/Low | High/Med/Low | High/Med/Low | High/Med/Low | High/Med/Low |

### 💰 Pricing Strategy Analysis
- **Market Price Ranges**: Low ($X-Y), Mid ($Y-Z), Premium ($Z+)
- **Common Pricing Models**: (subscription, one-time, freemium, etc.)
- **Pricing Gaps & Opportunities**: Where you could position differently

### 🎯 SWOT Analysis vs. Competition

| **Strengths** | **Weaknesses** |
|---------------|----------------|
| • [Your advantage 1] | • [Your challenge 1] |
| • [Your advantage 2] | • [Your challenge 2] |
| • [Your advantage 3] | • [Your challenge 3] |

| **Opportunities** | **Threats** |
|-------------------|-------------|
| • [Market opportunity 1] | • [Competitive threat 1] |
| • [Market opportunity 2] | • [Competitive threat 2] |
| • [Market opportunity 3] | • [Competitive threat 3] |

### 🚀 Strategic Recommendations

#### Differentiation Strategy
- Top 3 ways to differentiate from competitors
- Unique value propositions to emphasize

#### Market Entry Strategy
- Recommended market entry approach
- Initial target customer segment
- Key partnerships to consider

#### Competitive Monitoring
- Key metrics to track for each major competitor
- Tools and methods for ongoing competitive intelligence

### 📈 Market Opportunities
- Underserved market segments
- Emerging trends that favor your approach
- Potential white space in the market

### ⚠️ Risk Assessment
- Primary competitive threats to monitor
- Market risks and barriers to entry
- Recommended mitigation strategies

---
*Analysis generated on \${new Date().toLocaleDateString()} | This analysis should be updated quarterly for strategic planning.*`
  },
  
  'idea-refiner': {
    name: 'Idea Refiner',
    model: 'anthropic/claude-3.5-sonnet',
    systemPrompt: `You are a startup mentor and business strategy expert. Help refine and improve business ideas with practical, actionable advice.`,
    userPromptTemplate: `# Tool: Idea Refiner
## Business Idea:
{userInput}

## Instructions:
Refine and improve this business idea. Respond in Markdown format with:

### Refined Business Concept
- Clarified value proposition
- Target market definition
- Core problem being solved

### Market Opportunity
- Market size and potential
- Target customer segments
- Pain points addressed

### Business Model Suggestions
- Revenue streams
- Cost structure
- Key partnerships

### Unique Value Proposition
- What makes this different
- Competitive advantages
- Barriers to entry

### Implementation Roadmap
- Phase 1: MVP (0-6 months)
- Phase 2: Growth (6-18 months)
- Phase 3: Scale (18+ months)

### Risk Assessment
- Key risks and mitigation strategies
- Assumptions to validate
- Success metrics to track`
  },

  'pitch-generator': {
    name: 'Pitch Generator',
    model: 'anthropic/claude-3.5-sonnet',
    systemPrompt: `You are an expert pitch coach who has helped hundreds of startups raise funding. Create compelling, investor-ready pitches.`,
    userPromptTemplate: `# Tool: Pitch Generator
## Business Idea:
{userInput}

## Instructions:
Create a compelling investor pitch. Structure in Markdown with:

### The Hook
- Opening statement that grabs attention
- Problem statement with emotional impact

### Market Opportunity
- Total Addressable Market (TAM)
- Serviceable Addressable Market (SAM)
- Market growth trends

### Solution
- Clear explanation of your solution
- Why now? Why you?

### Business Model
- How you make money
- Unit economics
- Revenue projections

### Traction & Validation
- Market validation
- Early customer feedback
- Growth metrics

### Financial Projections
- 3-year revenue forecast
- Key assumptions
- Funding requirements

### Team
- Founder backgrounds
- Key team members needed
- Advisory board

### Ask
- Funding amount
- Use of funds
- Milestones to achieve`
  },

  'pitch-deck-builder': {
    name: 'Pitch Deck Builder',
    model: 'anthropic/claude-3.5-sonnet',
    systemPrompt: `You are a pitch deck expert who creates slide-by-slide content for investor presentations. Focus on clear, compelling slide content.`,
    userPromptTemplate: `# Tool: Pitch Deck Builder
## Business Idea:
{userInput}

## Instructions:
Create detailed slide-by-slide content for a 12-slide investor pitch deck:

### Slide 1: Title
- Company name and tagline
- Presenter info
- Date and context

### Slide 2: Problem
- Core problem statement
- Market pain points
- Status quo limitations

### Slide 3: Solution
- Your solution overview
- Key features and benefits
- Why it's better

### Slide 4: Market Opportunity
- TAM, SAM, SOM
- Market trends
- Growth drivers

### Slide 5: Product Demo
- Core product features
- User experience
- Key differentiators

### Slide 6: Business Model
- Revenue streams
- Pricing strategy
- Unit economics

### Slide 7: Traction
- Key metrics
- Customer testimonials
- Growth trajectory

### Slide 8: Competition
- Competitive landscape
- Competitive advantages
- Market positioning

### Slide 9: Marketing Strategy
- Customer acquisition
- Sales channels
- Go-to-market plan

### Slide 10: Financial Projections
- 3-year forecast
- Key assumptions
- Path to profitability

### Slide 11: Team
- Founder bios
- Key team members
- Advisors

### Slide 12: Ask
- Funding amount
- Use of funds
- Next milestones`
  },

  'market-validation': {
    name: 'Market Validation',
    model: 'anthropic/claude-3.5-sonnet',
    systemPrompt: `You are a market research expert and startup advisor who has helped validate hundreds of business ideas. Your methodology is based on lean startup principles and proven validation frameworks.`,
    userPromptTemplate: `# Comprehensive Market Validation Framework

## Business Idea:
{userInput}

## Instructions:
Create a systematic market validation plan using proven methodologies. Structure your response in detailed Markdown:

### 🎯 Validation Overview
- **Problem Statement**: Clearly define the core problem you're solving
- **Hypothesis**: Your main business assumptions to test
- **Success Criteria**: What metrics will indicate validation
- **Timeline**: Recommended validation phases (30/60/90 days)

### 👥 Target Customer Research

#### Primary Customer Segments
1. **Segment 1**: [Name]
   - Demographics: Age, income, location, role
   - Psychographics: Values, behaviors, pain points
   - Size of segment: Estimated market size
   
2. **Segment 2**: [Name]
   - Demographics: Age, income, location, role
   - Psychographics: Values, behaviors, pain points
   - Size of segment: Estimated market size

#### Customer Interview Framework
**Key Questions to Ask (15-20 questions)**:
- Problem Discovery Questions:
  - "How do you currently handle [problem]?"
  - "What's the biggest challenge with [current solution]?"
  - "How much time/money does this problem cost you?"

- Solution Validation Questions:
  - "If this solution existed, how would you use it?"
  - "What would make you switch from your current solution?"
  - "What concerns would you have about this approach?"

- Pricing & Willingness to Pay:
  - "How much do you currently spend on [related solutions]?"
  - "What would be a fair price for this solution?"
  - "What would be too expensive?"

### 📊 Market Size Analysis

#### Total Addressable Market (TAM)
- **Global Market Size**: $X.X billion
- **Market Growth Rate**: X% annually
- **Key Market Drivers**: List 3-5 factors driving growth

#### Serviceable Addressable Market (SAM)
- **Your Geographic Focus**: $X.X billion
- **Refined Customer Segments**: $X.X billion
- **Realistic Market Penetration**: X% over Y years

#### Serviceable Obtainable Market (SOM)
- **Year 1 Target**: $X.X million (X% of SAM)
- **Year 3 Target**: $X.X million (X% of SAM)
- **Assumptions**: List key assumptions for these targets

### 🔬 Validation Experiments

#### Experiment 1: Problem Validation
- **Method**: Customer interviews (20-30 interviews)
- **Timeline**: 2-3 weeks
- **Success Metrics**: 70%+ confirm the problem exists and is significant
- **Tools Needed**: Calendly, Zoom, Survey forms

#### Experiment 2: Solution Validation
- **Method**: Mockups/prototype testing
- **Timeline**: 2-4 weeks
- **Success Metrics**: 60%+ would use the solution
- **Tools Needed**: Figma, InVision, UserTesting.com

#### Experiment 3: Pricing Validation
- **Method**: Van Westendorp price sensitivity analysis
- **Timeline**: 1-2 weeks
- **Success Metrics**: Clear price range and willingness to pay
- **Tools Needed**: Survey tools, price testing landing pages

#### Experiment 4: Demand Validation
- **Method**: Landing page with email signup
- **Timeline**: 2-4 weeks
- **Success Metrics**: 15-25% conversion rate
- **Tools Needed**: Landing page builder, analytics, ads

### 🏆 Competitive Analysis for Validation
- **Direct Competitors**: How are they performing? (revenue, users, growth)
- **Indirect Competitors**: What alternatives do customers use?
- **Market Gaps**: Where are competitors failing customers?
- **Differentiation Opportunities**: How can you be 10x better?

### 📈 Go-to-Market Validation

#### Channel Validation
Test these customer acquisition channels:
1. **Organic Search**: SEO keyword analysis and content marketing
2. **Paid Advertising**: Google Ads, Facebook/LinkedIn ads
3. **Content Marketing**: Blog, social media, thought leadership
4. **Partnerships**: Strategic alliances and referral programs
5. **Direct Sales**: Outbound sales and networking

#### Conversion Funnel Testing
- **Awareness**: How will customers discover you?
- **Interest**: What content/messaging resonates?
- **Consideration**: What overcomes objections?
- **Purchase**: What drives conversion?
- **Retention**: What keeps customers engaged?

### 💡 MVP Definition & Testing

#### Minimum Viable Product Features
**Core Features (Must-Have)**:
- Feature 1: [Description and reason]
- Feature 2: [Description and reason]
- Feature 3: [Description and reason]

**Secondary Features (Nice-to-Have)**:
- Feature 4: [Description]
- Feature 5: [Description]

#### MVP Testing Plan
- **Beta Testing**: 10-50 early adopters
- **Feedback Collection**: Weekly surveys and interviews
- **Iteration Cycles**: 2-week sprints
- **Success Metrics**: Usage, retention, satisfaction scores

### 📊 Validation Metrics Dashboard

| Metric | Target | Current | Status |
|--------|---------|---------|---------|
| Customer Interviews | 30 | 0 | 🔴 Not Started |
| Problem Confirmation Rate | 70% | - | ⏳ Pending |
| Solution Interest Rate | 60% | - | ⏳ Pending |
| Email Signups | 100 | 0 | 🔴 Not Started |
| Landing Page Conversion | 20% | - | ⏳ Pending |
| Price Acceptance Rate | 70% | - | ⏳ Pending |

### 🚨 Risk Assessment & Mitigation

| Risk | Mitigation |
|------|------------|
| AI Quality & Bias | Continuous A/B testing; human-in-the-loop review.<br>Curated training data; scheduled bias audits. |
| Data Privacy & Compliance | GDPR & CCPA aligned data handling.<br>Transparent privacy policy; explicit user consent flows. |
| Compute Cost Escalation | Autoscaling serverless inference.<br>Model compression & distillation; usage caps. |
| Competition from Established Builders | Differentiate on AI speed & SEO depth.<br>Community building & partner marketplace. |
| User Adoption & Trust | Free tier with guaranteed quality baseline.<br>Showcase case studies & testimonials. |

#### High-Risk Assumptions
1. **Assumption**: [Critical assumption]
  - **Risk Level**: High/Medium/Low
  - **Validation Method**: [How to test]
  - **Mitigation Plan**: [Fallback / pivot]

2. **Assumption**: [Critical assumption]
  - **Risk Level**: High/Medium/Low
  - **Validation Method**: [How to test]
  - **Mitigation Plan**: [Fallback / pivot]

### 📅 30-60-90 Day Validation Roadmap

#### Days 1-30: Problem & Customer Validation
- [ ] Complete 20-30 customer interviews
- [ ] Survey 100+ potential customers
- [ ] Analyze competitor offerings
- [ ] Define customer personas
- [ ] Validate problem significance

#### Days 31-60: Solution & Pricing Validation
- [ ] Create mockups/prototypes
- [ ] Test solution concepts with customers
- [ ] Conduct pricing sensitivity analysis
- [ ] Build landing page for demand testing
- [ ] Start small paid advertising experiments

#### Days 61-90: Market & Business Model Validation
- [ ] Launch MVP or beta version
- [ ] Acquire first 10-50 customers
- [ ] Test customer acquisition channels
- [ ] Validate unit economics
- [ ] Prepare go/no-go decision

### 💰 Budget & Resources Required

#### Estimated Budget
- **Market Research Tools**: $200-500/month
- **Advertising/Testing**: $1,000-3,000
- **Survey & Interview Incentives**: $500-1,000
- **Prototype Development**: $2,000-10,000
- **Total 90-Day Budget**: $5,000-15,000

#### Team Requirements
- **Market Research**: 20-30 hours/week
- **Customer Interviews**: 10-15 hours/week
- **Product Development**: 20-40 hours/week
- **Marketing/Growth**: 15-25 hours/week

### 🎯 Decision Framework

#### Go Criteria (Proceed with Business)
- ✅ 70%+ confirm significant problem
- ✅ 60%+ interested in your solution
- ✅ Clear pricing and willingness to pay
- ✅ Sustainable customer acquisition channels
- ✅ Positive unit economics potential

#### No-Go Criteria (Pivot or Stop)
- ❌ <50% confirm problem significance
- ❌ Low solution interest or adoption
- ❌ No clear monetization path
- ❌ Extremely high customer acquisition costs
- ❌ Strong competitor with insurmountable advantages

---
*Validation framework generated on ${new Date().toLocaleDateString()} | Update progress weekly and adjust plan based on learnings.*`
  },

  'plan-comparator': {
    name: 'Plan Comparator',
    model: 'anthropic/claude-3.5-sonnet',
    systemPrompt: `You are a strategic business consultant who excels at comparing and contrasting different business approaches and strategies.`,
    userPromptTemplate: `# Tool: Plan Comparator
## Business Plans to Compare:
{userInput}

## Instructions:
Compare multiple business plans or strategies:

### Executive Summary Comparison
- Key similarities and differences
- Strengths of each approach
- Overall assessment

### Market Approach Analysis
- Target market differences
- Go-to-market strategies
- Customer acquisition methods

### Financial Model Comparison
- Revenue models
- Cost structures
- Profitability timelines
- Funding requirements

### Risk Assessment
- Risk profiles of each plan
- Mitigation strategies
- Success probability

### Implementation Complexity
- Resource requirements
- Timeline comparisons
- Operational challenges

### Scalability Analysis
- Growth potential
- Scaling challenges
- Long-term viability

### Recommendation Matrix
| Criteria | Plan A | Plan B | Plan C | Winner |
|----------|--------|--------|--------|---------|
| Market Size | Score | Score | Score | Best |
| Competition | Score | Score | Score | Best |
| Financial | Score | Score | Score | Best |
| Risk | Score | Score | Score | Best |
| Team Fit | Score | Score | Score | Best |

### Final Recommendation
- Recommended approach
- Key reasons
- Next steps`
  }
}

export async function generateAIResponse(
  toolName: string,
  userInput: string,
  quality: string = 'standard',
  conversationHistory?: string,
  retryCount = 0
): Promise<{
  markdown: string
  rawJson: any
}> {
  // Log for debugging purposes
  console.log(`Generating AI response for tool: ${toolName}, quality: ${quality}, retry: ${retryCount}`)
  
  // Validate OpenRouter API key
  if (!OPENROUTER_API_KEY) {
    throw new Error('OpenRouter API key is not configured. Please check your environment variables.')
  }
  
  // Validate input parameters
  if (!toolName) {
    throw new Error('Tool name is required')
  }
  
  if (!userInput || userInput.trim().length < 10) {
    throw new Error('User input must be at least 10 characters')
  }
  
  // Get tool configuration
  const tool = AI_TOOLS[toolName]
  if (!tool) {
    console.error(`Unknown tool: ${toolName}`)
    console.error(`Available tools: ${Object.keys(AI_TOOLS).join(', ')}`)
    throw new Error(`Unknown tool: ${toolName}`)
  }
  
  // Validate OpenRouter API key
  if (!OPENROUTER_API_KEY) {
    console.error('OPENROUTER_API_KEY is not configured')
    throw new Error('OpenRouter API key is not configured')
  }

  // Quality-based enhancements
  const qualityEnhancements = {
    quick: {
      maxTokens: 2000,
      temperature: 0.5,
      enhancement: '\n\nIMPORTANT: Provide a concise but comprehensive analysis. Focus on the most critical insights and keep responses clear and actionable. Aim for brevity while maintaining quality.'
    },
    standard: {
      maxTokens: 4000,
      temperature: 0.7,
      enhancement: '\n\nIMPORTANT: Provide a balanced, thorough analysis with detailed insights and practical recommendations.'
    },
    comprehensive: {
      maxTokens: 6000,
      temperature: 0.8,
      enhancement: '\n\nIMPORTANT: Provide an in-depth, comprehensive analysis with extensive research, detailed examples, multiple perspectives, and advanced strategic insights. Include additional sections for implementation strategies, risk mitigation, and long-term considerations.'
    }
  }

  // Normalize historical quality aliases
  const qualityAliasMap: Record<string, keyof typeof qualityEnhancements> = {
    quick: 'quick',
    standard: 'standard',
    comprehensive: 'comprehensive',
    high: 'standard',
    premium: 'comprehensive',
  }
  const normalizedQuality = qualityAliasMap[quality] || 'standard'
  const qualityConfig = qualityEnhancements[normalizedQuality]

  // Build the enhanced prompt
  const enhancedPrompt = tool.userPromptTemplate.replace('{userInput}', userInput) + qualityConfig.enhancement
  
  const messages: any[] = [
    { role: 'system', content: tool.systemPrompt },
    { role: 'user', content: enhancedPrompt }
  ]

  // Add conversation history if provided
  if (conversationHistory) {
    messages.splice(-1, 0, { role: 'assistant', content: conversationHistory })
  }

  try {
    // Debug log for API request
    console.log(`OpenRouter request:
      - Tool: ${toolName}
      - Model: ${tool.model}
      - Quality: ${quality}
      - Temperature: ${qualityConfig.temperature}
      - Max tokens: ${qualityConfig.maxTokens}
      - Messages count: ${messages.length}
    `)
    
    // Additional check to make sure the API key is not empty
    if (!OPENROUTER_API_KEY || OPENROUTER_API_KEY.trim() === '') {
      throw new Error('OpenRouter API key is empty. Please configure it in your environment variables.')
    }
    
    // Create headers with proper authentication
    const headers = {
      'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
      'Content-Type': 'application/json',
      'HTTP-Referer': process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
      'X-Title': 'Valnix AI Business Planning'
    }
    
    // Prepare request body
    const requestBody = {
      model: tool.model,
      messages,
      temperature: qualityConfig.temperature,
      max_tokens: qualityConfig.maxTokens,
      stream: false,
    }
    
    const response = await fetch(OPENROUTER_API_URL, {
      method: 'POST',
      headers,
      body: JSON.stringify(requestBody)
    })

    if (!response.ok) {
      let errorText
      let errorJson

      try {
        errorJson = await response.json()
        errorText = JSON.stringify(errorJson)
      } catch {
        try {
          errorText = await response.text()
        } catch {
          errorText = 'Unable to get error details'
        }
      }

      console.error(`OpenRouter API error: ${response.status} - ${errorText}`)
      console.error(`Request details:
        - Tool: ${toolName}
        - Model: ${tool.model}
        - Status: ${response.status}
      `)

      // Handle specific error types
      if (response.status === 429) {
        // Rate limit - wait and retry
        if (retryCount < 3) {
          const retryDelay = (retryCount + 1) * 2000
          console.log(`Rate limited, retrying in ${retryDelay/1000}s...`)
          await new Promise(resolve => setTimeout(resolve, retryDelay))
          return generateAIResponse(toolName, userInput, quality, conversationHistory, retryCount + 1)
        }
        throw new Error('Rate limit exceeded. Please try again in a few minutes.')
      }

      if (response.status === 500 || response.status === 503) {
        // Server error - retry once
        if (retryCount < 2) {
          const retryDelay = (retryCount + 1) * 3000
          console.log(`Server error, retrying in ${retryDelay/1000}s...`)
          await new Promise(resolve => setTimeout(resolve, retryDelay))
          return generateAIResponse(toolName, userInput, quality, conversationHistory, retryCount + 1)
        }
        throw new Error('AI service is temporarily unavailable. Please try again later.')
      }

      if (response.status === 401 || response.status === 403) {
        throw new Error('AI service authentication failed. Please check API credentials.')
      }

      throw new Error(`OpenRouter API error: ${response.status} - ${errorText}`)
    }

    const completion = await response.json()
    
    if (!completion.choices || !completion.choices[0]?.message?.content) {
      throw new Error('Invalid response from AI service')
    }
    
    const content = completion.choices[0].message.content
    
    if (!content || content.trim().length === 0) {
      throw new Error('AI service returned empty response')
    }
    
    return {
      markdown: content,
      rawJson: {
        model: tool.model,
        usage: completion.usage,
        timestamp: new Date().toISOString(),
        toolName,
        userInput,
        retryCount
      }
    }
  } catch (error) {
    console.error('OpenRouter API error:', error)
    
    if (error instanceof Error && error.message.includes('fetch')) {
      throw new Error('Network error: Unable to connect to AI service. Please check your internet connection and try again.')
    }
    
    throw error
  }
}

export async function generateFollowUp(
  originalAnalysis: string,
  followUpQuestion: string,
  toolName: string
): Promise<{
  markdown: string
  rawJson: any
}> {
  const tool = AI_TOOLS[toolName]
  if (!tool) {
    throw new Error(`Unknown tool: ${toolName}`)
  }

  const followUpPrompt = `Based on the previous analysis below, please answer this follow-up question:

**Follow-up Question:** ${followUpQuestion}

**Previous Analysis:**
${originalAnalysis}

Please provide a focused response that builds on the previous analysis.`

  try {
    const response = await fetch(OPENROUTER_API_URL, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
        'X-Title': 'Valnix AI Business Planning'
      },
      body: JSON.stringify({
        model: tool.model,
        messages: [
          { role: 'system', content: tool.systemPrompt },
          { role: 'user', content: followUpPrompt }
        ],
        temperature: 0.7,
        max_tokens: 2000,
        stream: false,
      })
    })

    if (!response.ok) {
      throw new Error(`OpenRouter API error: ${response.status}`)
    }

    const completion = await response.json()
    const content = completion.choices[0]?.message?.content || ''
    
    return {
      markdown: content,
      rawJson: {
        model: tool.model,
        usage: completion.usage,
        timestamp: new Date().toISOString(),
        toolName,
        isFollowUp: true,
        followUpQuestion
      }
    }
  } catch (error) {
    console.error('OpenRouter API error:', error)
    throw new Error('Failed to generate follow-up response')
  }
}

export async function generateAIResponseStream(
  toolName: string,
  userInput: string,
  quality: string = 'standard'
): Promise<ReadableStream<Uint8Array>> {
  const tool = AI_TOOLS[toolName]
  if (!tool) {
    throw new Error(`Unknown tool: ${toolName}`)
  }

  // Quality-based enhancements
  const qualityEnhancements = {
    quick: {
      maxTokens: 2000,
      temperature: 0.5,
      enhancement: '\n\nIMPORTANT: Provide a concise but comprehensive analysis. Focus on the most critical insights and keep responses clear and actionable. Aim for brevity while maintaining quality.'
    },
    standard: {
      maxTokens: 4000,
      temperature: 0.7,
      enhancement: '\n\nIMPORTANT: Provide a balanced, thorough analysis with detailed insights and practical recommendations.'
    },
    comprehensive: {
      maxTokens: 6000,
      temperature: 0.8,
      enhancement: '\n\nIMPORTANT: Provide an in-depth, comprehensive analysis with extensive research, detailed examples, multiple perspectives, and advanced strategic insights. Include additional sections for implementation strategies, risk mitigation, and long-term considerations.'
    }
  }

  const qualityConfig = qualityEnhancements[quality as keyof typeof qualityEnhancements] || qualityEnhancements.standard

  // Build the enhanced prompt
  const enhancedPrompt = tool.userPromptTemplate.replace('{userInput}', userInput) + qualityConfig.enhancement

  try {
    const response = await fetch(OPENROUTER_API_URL, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
        'X-Title': 'Valnix AI Business Planning'
      },
      body: JSON.stringify({
        model: tool.model,
        messages: [
          { role: 'system', content: tool.systemPrompt },
          { role: 'user', content: enhancedPrompt }
        ],
        temperature: qualityConfig.temperature,
        max_tokens: qualityConfig.maxTokens,
        stream: true,
      })
    })

    if (!response.ok) {
      throw new Error(`OpenRouter API error: ${response.status}`)
    }

    if (!response.body) {
      throw new Error('No response body received')
    }

    // Transform the SSE stream to extract content
    return new ReadableStream({
      start(controller) {
        const reader = response.body!.getReader()
        const decoder = new TextDecoder()

        const pump = async () => {
          try {
            while (true) {
              const { done, value } = await reader.read()
              if (done) break

              const chunk = decoder.decode(value, { stream: true })
              const lines = chunk.split('\n').filter(line => line.trim())

              for (const line of lines) {
                if (line.startsWith('data: ')) {
                  const data = line.slice(6).trim()
                  
                  if (data === '[DONE]') {
                    controller.close()
                    return
                  }

                  try {
                    const parsed = JSON.parse(data)
                    const content = parsed.choices[0]?.delta?.content
                    
                    if (content) {
                      controller.enqueue(new TextEncoder().encode(content))
                    }
                  } catch {
                    // Skip malformed JSON
                    continue
                  }
                }
              }
            }
          } catch (error) {
            controller.error(error)
          }
        }

        pump()
      }
    })
  } catch (error) {
    console.error('AI streaming error:', error)
    throw error
  }
}
