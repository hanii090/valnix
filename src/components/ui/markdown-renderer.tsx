"use client"

import React from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import type { Components } from 'react-markdown'

interface MarkdownRendererProps {
  content: string
  className?: string
}

export function MarkdownRenderer({ content, className = '' }: MarkdownRendererProps) {
  const components: Components = {
    h1: (props) => (
      <h1 className="mt-8 text-3xl font-display font-bold tracking-tight text-foreground" {...props} />
    ),
    h2: (props) => (
      <h2 className="mt-8 text-2xl font-display font-semibold tracking-tight text-foreground" {...props} />
    ),
    h3: (props) => (
      <h3 className="mt-6 text-xl font-display font-semibold text-foreground" {...props} />
    ),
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
