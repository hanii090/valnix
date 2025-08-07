import { ReactNode } from 'react'
import { BarChart3, TrendingUp, FileText, PenTool } from 'lucide-react'

export type ToolId = 
  | 'competitor-analysis'
  | 'market-validation'
  | 'business-plan'
  | 'pitch-generator'

interface Tool {
  id: ToolId
  name: string
  description: string
  shortDescription: string
  icon: typeof BarChart3
  category: 'research' | 'planning' | 'presentation'
  color: {
    from: string
    to: string
  }
}

export const TOOLS: Tool[] = [
  {
    id: 'competitor-analysis',
    name: 'Competitor Analysis',
    description: 'Analyze your competition and identify market opportunities with AI-powered insights.',
    shortDescription: 'Understand your competitive landscape',
    icon: BarChart3,
    category: 'research',
    color: {
      from: 'from-blue-500',
      to: 'to-indigo-500'
    }
  },
  {
    id: 'market-validation',
    name: 'Market Validation',
    description: 'Validate your market opportunity and identify target customer segments.',
    shortDescription: 'Validate your market opportunity',
    icon: TrendingUp,
    category: 'research',
    color: {
      from: 'from-green-500',
      to: 'to-emerald-500'
    }
  },
  {
    id: 'business-plan',
    name: 'Business Plan',
    description: 'Generate a comprehensive business plan with financial projections and strategy.',
    shortDescription: 'Create your business plan',
    icon: FileText,
    category: 'planning',
    color: {
      from: 'from-purple-500',
      to: 'to-pink-500'
    }
  },
  {
    id: 'pitch-generator',
    name: 'Pitch Generator',
    description: 'Create compelling investor pitches and presentation materials.',
    shortDescription: 'Generate investor pitches',
    icon: PenTool,
    category: 'presentation',
    color: {
      from: 'from-orange-500',
      to: 'to-red-500'
    }
  }
]
