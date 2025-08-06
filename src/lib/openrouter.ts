/* eslint-disable @typescript-eslint/no-explicit-any */
import OpenAI from 'openai'

const openai = new OpenAI({
  baseURL: 'https://openrouter.ai/api/v1',
  apiKey: process.env.OPENROUTER_API_KEY!,
})

export interface AIToolConfig {
  name: string
  systemPrompt: string
  userPromptTemplate: string
  model: string
}

export const AI_TOOLS: Record<string, AIToolConfig> = {
  'competitor-analysis': {
    name: 'Competitor Analysis',
    model: 'anthropic/claude-3.5-sonnet',
    systemPrompt: `You are an expert business analyst specializing in competitive intelligence. Provide comprehensive competitor analysis with actionable insights.`,
    userPromptTemplate: `# Tool: Competitor Analysis
## Business Idea:
{userInput}

## Instructions:
Analyze the competitive landscape for this business idea. Respond in well-structured Markdown format with the following sections:

### Real Competitors
- List 5-7 direct and indirect competitors
- Include company logos (use placeholder URLs) and links
- Brief description of each competitor

### SWOT Analysis
Create a detailed SWOT table comparing the proposed business with key competitors:

| Strengths | Weaknesses | Opportunities | Threats |
|-----------|------------|---------------|---------|
| [Details] | [Details]  | [Details]     | [Details] |

### Pricing Models
- Analyze competitor pricing strategies
- Compare different pricing tiers
- Identify pricing gaps and opportunities

### Market Map
- Position competitors on a market map
- Identify white space opportunities
- Suggest positioning strategy

### Key Insights
- Top 3 competitive advantages to focus on
- Main threats to watch
- Recommended market entry strategy`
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
    systemPrompt: `You are a market research expert specializing in startup validation. Provide practical validation strategies and frameworks.`,
    userPromptTemplate: `# Tool: Market Validation
## Business Idea:
{userInput}

## Instructions:
Create a comprehensive market validation plan:

### Key Assumptions to Test
- List critical business assumptions
- Risk level of each assumption
- Validation methods

### Target Customer Research
- Customer persona development
- Interview questions
- Survey design

### Market Size Validation
- Primary research methods
- Secondary research sources
- Data collection strategies

### Competitive Intelligence
- Competitor analysis framework
- Pricing research methods
- Feature comparison studies

### MVP Testing Strategy
- Minimum viable product definition
- Testing metrics
- Success criteria

### Validation Timeline
- 30-day validation plan
- Key milestones
- Go/no-go decision points

### Budget & Resources
- Research budget requirements
- Tools and platforms needed
- Team requirements

### Risk Mitigation
- What if assumptions are wrong?
- Pivot strategies
- Alternative approaches`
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
  conversationHistory?: string
): Promise<{
  markdown: string
  rawJson: any
}> {
  const tool = AI_TOOLS[toolName]
  if (!tool) {
    throw new Error(`Unknown tool: ${toolName}`)
  }

  // Build the prompt
  const userPrompt = tool.userPromptTemplate.replace('{userInput}', userInput)
  
  const messages: any[] = [
    { role: 'system', content: tool.systemPrompt },
    { role: 'user', content: userPrompt }
  ]

  // Add conversation history if provided
  if (conversationHistory) {
    messages.splice(-1, 0, { role: 'assistant', content: conversationHistory })
  }

  try {
    const completion = await openai.chat.completions.create({
      model: tool.model,
      messages,
      temperature: 0.7,
      max_tokens: 4000,
      stream: false,
    })

    const content = completion.choices[0]?.message?.content || ''
    
    return {
      markdown: content,
      rawJson: {
        model: tool.model,
        usage: completion.usage,
        timestamp: new Date().toISOString(),
        toolName,
        userInput
      }
    }
  } catch (error) {
    console.error('OpenRouter API error:', error)
    throw new Error('Failed to generate AI response')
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
    const completion = await openai.chat.completions.create({
      model: tool.model,
      messages: [
        { role: 'system', content: tool.systemPrompt },
        { role: 'user', content: followUpPrompt }
      ],
      temperature: 0.7,
      max_tokens: 2000,
      stream: false,
    })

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
