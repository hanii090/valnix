'use client'

import { useState } from 'react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import Link from 'next/link'
import { ArrowLeft, Download, Share2, Copy } from 'lucide-react'

interface TelemedicineTemplateClientProps {
  markdownContent: string
}

export function TelemedicineTemplateClient({ markdownContent }: TelemedicineTemplateClientProps) {
  const [isCopying, setIsCopying] = useState(false)

  const handleCopy = async () => {
    if (isCopying) return
    
    setIsCopying(true)
    try {
      await navigator.clipboard.writeText(markdownContent)
    } catch {
      alert('Failed to copy content')
    } finally {
      setTimeout(() => setIsCopying(false), 2000)
    }
  }

  return (
    <>
      {/* Header */}
      <div className="mb-8">
        <Link href="/plan-gallery">
          <Button variant="ghost" className="mb-4">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Gallery
          </Button>
        </Link>
        
        <div className="flex items-center gap-4 mb-4">
          <Badge variant="secondary">Healthcare</Badge>
          <div className="flex items-center gap-1 text-sm text-muted-foreground">
            <span>Template</span>
          </div>
        </div>
        
        <h1 className="text-4xl font-bold text-foreground mb-4">
          Telemedicine Consultation Platform
        </h1>
        
        <p className="text-lg text-muted-foreground max-w-3xl">
          Virtual healthcare platform connecting patients with specialists. Comprehensive 
          regulatory analysis, user acquisition, and scaling strategy.
        </p>
      </div>

      {/* Actions */}
      <div className="flex flex-wrap gap-4 mb-8">
        <Button onClick={handleCopy} disabled={isCopying}>
          <Copy className="w-4 h-4 mr-2" />
          {isCopying ? 'Copied!' : 'Copy Template'}
        </Button>
        <Button variant="outline" disabled>
          <Download className="w-4 h-4 mr-2" />
          Download PDF
        </Button>
        <Button variant="outline" disabled>
          <Share2 className="w-4 h-4 mr-2" />
          Share
        </Button>
      </div>

      {/* Content */}
      <Card className="p-8 lg:p-12">
        <div 
          className="prose prose-lg max-w-none dark:prose-invert"
          dangerouslySetInnerHTML={{ 
            __html: markdownContent
              .replace(/\n/g, '<br/>')
              .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
              .replace(/^# (.*$)/gm, '<h1 class="text-3xl font-bold mb-6">$1</h1>')
              .replace(/^## (.*$)/gm, '<h2 class="text-2xl font-semibold mt-8 mb-4">$1</h2>')
              .replace(/^### (.*$)/gm, '<h3 class="text-xl font-medium mt-6 mb-3">$1</h3>')
          }}
        />
      </Card>

      {/* CTA */}
      <div className="text-center mt-12">
        <Card className="p-8 bg-gradient-to-r from-primary/5 to-blue-500/5">
          <h3 className="text-xl font-semibold text-foreground mb-4">
            Ready to Create Your Own Business Plan?
          </h3>
          <p className="text-muted-foreground mb-6">
            Use this template as a starting point and customize it with our AI-powered tools.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button asChild>
              <Link href="/dashboard">Start Building</Link>
            </Button>
            <Button variant="outline" asChild>
              <Link href="/tools/competitor-analysis">Try AI Tools</Link>
            </Button>
          </div>
        </Card>
      </div>
    </>
  )
}
