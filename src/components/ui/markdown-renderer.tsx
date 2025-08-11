"use client"

import React from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import type { Components } from 'react-markdown'
import {
  FileText,
  BarChart3,
  Target,
  DollarSign,
  Lightbulb,
  Users,
  TrendingUp,
  Presentation,
} from 'lucide-react'
 
interface MarkdownRendererProps {
  content: string
  className?: string
}

export function MarkdownRenderer({ content, className = '' }: MarkdownRendererProps) {
  const iconForHeading = (raw: string) => {
    const text = raw.toLowerCase()
    if (text.includes('executive') || text.includes('summary')) return FileText
    if (text.includes('market') || text.includes('analysis') || text.includes('validation')) return BarChart3
    if (text.includes('strategy') || text.includes('go-to-market') || text.includes('plan')) return Target
    if (text.includes('financial') || text.includes('revenue') || text.includes('pricing')) return DollarSign
    if (text.includes('idea') || text.includes('concept') || text.includes('vision')) return Lightbulb
    if (text.includes('competitor') || text.includes('competition')) return Users
    if (text.includes('growth') || text.includes('traction') || text.includes('trend')) return TrendingUp
    if (text.includes('deck') || text.includes('slides') || text.includes('pitch')) return Presentation
    return null
  }

  const withIcon = (level: 1 | 2 | 3) => {
    const base = level === 1
      ? 'mt-8 text-3xl font-display font-bold tracking-tight text-foreground'
      : level === 2
      ? 'mt-8 text-2xl font-display font-semibold tracking-tight text-foreground'
      : 'mt-6 text-xl font-display font-semibold text-foreground'

    const Comp: Components['h1'] = ({ children, ...props }) => {
      const raw = React.Children.toArray(children).map((c) => (typeof c === 'string' ? c : '')).join(' ')
      const Icon = iconForHeading(raw)
      return (
        <div className="flex items-center gap-2">
          {Icon ? (
            <span className="inline-flex w-8 h-8 items-center justify-center rounded-lg bg-brand/10 text-brand">
              <Icon className="w-4 h-4" />
            </span>
          ) : null}
          {level === 1 ? (
            <h1 className={base} {...props}>{children}</h1>
          ) : level === 2 ? (
            <h2 className={base} {...props}>{children}</h2>
          ) : (
            <h3 className={base} {...props}>{children}</h3>
          )}
        </div>
      )
    }
  ;(Comp as React.FunctionComponent).displayName = `MarkdownH${level}`
    return Comp
  }

  const components: Components = {
  h1: withIcon(1),
  h2: withIcon(2),
  h3: withIcon(3),
    p: (props) => (
      <p className="leading-relaxed text-muted-foreground" {...props} />
    ),
    ul: (props) => (
      <ul className="list-disc pl-6 space-y-2" {...props} />
    ),
    ol: (props) => (
      <ol className="list-decimal pl-6 space-y-2" {...props} />
    ),
    blockquote: (props) => (
      <blockquote className="border-l-4 border-brand/40 pl-4 italic text-muted-foreground" {...props} />
    ),
    code: ({ children, className, ...props }) => {
      const text = String(children ?? '')
      const isBlock = text.includes('\n')
      if (!isBlock) {
        return (
          <code className={`px-1.5 py-0.5 rounded bg-muted text-foreground/90 ${className ?? ''}`} {...props}>
            {children}
          </code>
        )
      }
      return (
        <pre className="p-4 rounded-xl bg-muted overflow-auto">
          <code className={className} {...props}>{children}</code>
        </pre>
      )
    },
    table: (props) => (
      <div className="overflow-x-auto rounded-xl border border-border">
        <table className="w-full text-sm" {...props} />
      </div>
    ),
    th: (props) => (
      <th className="px-3 py-2 text-left font-medium bg-muted/40" {...props} />
    ),
    td: (props) => (
      <td className="px-3 py-2 align-top" {...props} />
    ),
    hr: () => <hr className="my-8 border-border" />,
  }
  return (
    <div className={`prose prose-slate dark:prose-invert max-w-none ${className}`}>
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
        {content}
      </ReactMarkdown>
    </div>
  )
}
