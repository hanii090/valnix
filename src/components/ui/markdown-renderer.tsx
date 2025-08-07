'use client'

interface MarkdownRendererProps {
  content: string
  className?: string
}

export function MarkdownRenderer({ content, className = '' }: MarkdownRendererProps) {
  const renderMarkdownToHTML = (markdown: string): string => {
    return markdown.split('\n').map(line => {
      if (line.startsWith('# ')) {
        return `<h1 class="text-3xl font-bold text-foreground mb-6">${line.substring(2)}</h1>`
      } else if (line.startsWith('## ')) {
        return `<h2 class="text-2xl font-semibold text-foreground mt-8 mb-4">${line.substring(3)}</h2>`
      } else if (line.startsWith('### ')) {
        return `<h3 class="text-xl font-semibold text-foreground mt-6 mb-3">${line.substring(4)}</h3>`
      } else if (line.startsWith('**') && line.endsWith('**')) {
        return `<p class="font-semibold text-foreground mb-3">${line.substring(2, line.length - 2)}</p>`
      } else if (line.startsWith('- ')) {
        return `<li class="text-muted-foreground ml-4 mb-1">${line.substring(2)}</li>`
      } else if (line.trim() === '') {
        return '<br/>'
      } else {
        return `<p class="text-muted-foreground leading-relaxed mb-3">${line}</p>`
      }
    }).join('')
  }

  return (
    <div 
      className={`prose prose-lg max-w-none dark:prose-invert ${className}`}
      dangerouslySetInnerHTML={{ 
        __html: renderMarkdownToHTML(content)
      }}
    />
  )
}
