'use client'

import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ArrowLeft, Download, Share2, Copy } from 'lucide-react'

interface TemplateHeaderProps {
  title: string
  category: string
  description: string
  onShare?: () => void
  onCopy?: () => void
  onUseTemplate?: () => void
}

export function TemplateHeader({ 
  title, 
  category, 
  description, 
  onShare, 
  onCopy, 
  onUseTemplate 
}: TemplateHeaderProps) {
  return (
    <div className="mb-8">
      <Link href="/plan-gallery" className="inline-flex items-center text-muted-foreground hover:text-foreground mb-4">
        <ArrowLeft className="w-4 h-4 mr-2" />
        Back to Gallery
      </Link>
      
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <Badge variant="secondary" className="bg-primary/10 text-primary border-primary/20">
              {category}
            </Badge>
            <span className="text-sm text-muted-foreground">Template</span>
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-foreground">
            {title}
          </h1>
          <p className="text-muted-foreground mt-2">
            {description}
          </p>
        </div>
        
        <div className="flex gap-2">
          {onShare && (
            <Button variant="outline" className="flex items-center gap-2" onClick={onShare}>
              <Share2 className="w-4 h-4" />
              Share
            </Button>
          )}
          {onCopy && (
            <Button variant="outline" className="flex items-center gap-2" onClick={onCopy}>
              <Copy className="w-4 h-4" />
              Copy Link
            </Button>
          )}
          {onUseTemplate && (
            <Button className="flex items-center gap-2 bg-primary hover:bg-primary/90" onClick={onUseTemplate}>
              <Download className="w-4 h-4" />
              Use Template
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}
