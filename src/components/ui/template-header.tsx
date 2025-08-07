'use client'

import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ArrowLeft, Download, Share2, Copy, CheckCircle2 } from 'lucide-react'
import { useState, useRef, useEffect } from 'react'
import { cn } from '@/lib/utils'

interface TemplateHeaderProps {
  title: string
  category: string
  description: string
  isLoading?: boolean
  onShare?: () => void
  onCopy?: () => void
  onUseTemplate?: () => void
  className?: string
}

export function TemplateHeader({ 
  title, 
  category, 
  description, 
  isLoading = false,
  onShare, 
  onCopy, 
  onUseTemplate,
  className 
}: TemplateHeaderProps) {
  const [copySuccess, setCopySuccess] = useState(false)
  const [isSharing, setIsSharing] = useState(false)
  const [isUsing, setIsUsing] = useState(false)
  const headerRef = useRef<HTMLDivElement>(null)

  // GSAP animation on mount
  useEffect(() => {
    if (headerRef.current && typeof window !== 'undefined') {
      const gsap = (window as unknown as { gsap: unknown }).gsap
      if (gsap && typeof gsap === 'object' && gsap !== null && 'fromTo' in gsap) {
        const gsapInstance = gsap as {
          fromTo: (targets: unknown, fromVars: unknown, toVars: unknown) => void
        }
        gsapInstance.fromTo(headerRef.current.children, 
          { opacity: 0, y: 20 },
          { opacity: 1, y: 0, duration: 0.6, stagger: 0.1, ease: "power2.out" }
        )
      }
    }
  }, [])

  // Enhanced copy handler with feedback
  const handleCopy = async () => {
    if (!onCopy) return
    
    try {
      setCopySuccess(false)
      await onCopy()
      setCopySuccess(true)
      setTimeout(() => setCopySuccess(false), 2000)
    } catch (error) {
      console.error('Copy failed:', error)
    }
  }

  // Enhanced share handler with loading state
  const handleShare = async () => {
    if (!onShare || isSharing) return
    
    try {
      setIsSharing(true)
      await onShare()
    } catch (error) {
      console.error('Share failed:', error)
    } finally {
      setIsSharing(false)
    }
  }

  // Enhanced use template handler with loading state
  const handleUseTemplate = async () => {
    if (!onUseTemplate || isUsing) return
    
    try {
      setIsUsing(true)
      await onUseTemplate()
    } catch (error) {
      console.error('Use template failed:', error)
    } finally {
      setIsUsing(false)
    }
  }

  // Get category-specific styling
  const getCategoryColor = (cat: string) => {
    const colors: Record<string, string> = {
      'marketing': 'bg-gradient-to-r from-pink-500/10 to-rose-500/10 text-pink-600 border-pink-200/30 dark:text-pink-400 dark:border-pink-500/30',
      'technology': 'bg-gradient-to-r from-blue-500/10 to-cyan-500/10 text-blue-600 border-blue-200/30 dark:text-blue-400 dark:border-blue-500/30',
      'ecommerce': 'bg-gradient-to-r from-green-500/10 to-emerald-500/10 text-green-600 border-green-200/30 dark:text-green-400 dark:border-green-500/30',
      'fintech': 'bg-gradient-to-r from-yellow-500/10 to-orange-500/10 text-yellow-600 border-yellow-200/30 dark:text-yellow-400 dark:border-yellow-500/30',
      'healthcare': 'bg-gradient-to-r from-purple-500/10 to-violet-500/10 text-purple-600 border-purple-200/30 dark:text-purple-400 dark:border-purple-500/30'
    }
    return colors[cat.toLowerCase()] || 'bg-gradient-to-r from-slate-500/10 to-gray-500/10 text-slate-600 border-slate-200/30 dark:text-slate-400 dark:border-slate-500/30'
  }

  return (
    <header 
      ref={headerRef}
      className={cn("mb-8 animate-fade-in", className)}
      role="banner"
    >
      {/* Navigation breadcrumb */}
      <nav aria-label="Breadcrumb" className="mb-6">
        <Link 
          href="/plan-gallery" 
          className="group inline-flex items-center text-muted-foreground hover:text-foreground transition-all duration-200 hover:translate-x-1"
          aria-label="Return to plan gallery"
        >
          <ArrowLeft className="w-4 h-4 mr-2 transition-transform group-hover:-translate-x-1" />
          <span className="text-sm font-medium">Back to Gallery</span>
        </Link>
      </nav>
      
      {/* Main header content */}
      <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6">
        {/* Content section */}
        <div className="flex-1 space-y-4">
          {/* Category and type indicators */}
          <div className="flex items-center gap-3 flex-wrap">
            <Badge 
              variant="secondary" 
              className={cn(
                "px-3 py-1.5 text-sm font-medium rounded-full border transition-all duration-200",
                getCategoryColor(category)
              )}
              aria-label={`Category: ${category}`}
            >
              {category}
            </Badge>
            <span className="text-sm text-muted-foreground font-medium bg-muted/30 px-3 py-1 rounded-full">
              Business Template
            </span>
            {isLoading && (
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <div className="w-3 h-3 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
                Loading...
              </div>
            )}
          </div>

          {/* Title with gradient text */}
          <h1 
            className="text-3xl md:text-4xl lg:text-5xl font-bold text-balance leading-tight bg-gradient-to-r from-foreground via-foreground to-muted-foreground bg-clip-text text-transparent"
            tabIndex={0}
            aria-label={`Template: ${title}`}
          >
            {title}
          </h1>

          {/* Description */}
          <p className="text-lg text-muted-foreground leading-relaxed max-w-2xl">
            {description}
          </p>
        </div>
        
        {/* Action buttons */}
        <div className="flex flex-col sm:flex-row gap-3 sm:items-center">
          {/* Share button */}
          {onShare && (
            <Button 
              variant="outline" 
              size="default"
              className="flex items-center gap-2 hover:bg-muted/50 hover:border-muted-foreground/20 transition-all duration-200 hover:shadow-md"
              onClick={handleShare}
              disabled={isSharing || isLoading}
              aria-label="Share this template"
            >
              <Share2 className={cn("w-4 h-4", isSharing && "animate-pulse")} />
              <span className="hidden sm:inline">
                {isSharing ? 'Sharing...' : 'Share'}
              </span>
            </Button>
          )}

          {/* Copy link button */}
          {onCopy && (
            <Button 
              variant="outline"
              size="default" 
              className={cn(
                "flex items-center gap-2 transition-all duration-200 hover:shadow-md",
                copySuccess 
                  ? "border-green-200 bg-green-50 text-green-700 hover:bg-green-50 dark:border-green-500/30 dark:bg-green-500/10 dark:text-green-400" 
                  : "hover:bg-muted/50 hover:border-muted-foreground/20"
              )}
              onClick={handleCopy}
              disabled={isLoading}
              aria-label={copySuccess ? "Link copied successfully" : "Copy template link"}
            >
              {copySuccess ? (
                <CheckCircle2 className="w-4 h-4 text-green-600 dark:text-green-400" />
              ) : (
                <Copy className="w-4 h-4" />
              )}
              <span className="hidden sm:inline">
                {copySuccess ? 'Copied!' : 'Copy Link'}
              </span>
            </Button>
          )}

          {/* Use template button - primary CTA */}
          {onUseTemplate && (
            <Button 
              size="default"
              className={cn(
                "flex items-center gap-2 font-medium transition-all duration-200",
                "bg-gradient-to-r from-primary to-blue-500 hover:from-primary/90 hover:to-blue-500/90",
                "hover:shadow-lg hover:scale-[1.02] active:scale-[0.98]",
                "text-white border-0"
              )}
              onClick={handleUseTemplate}
              disabled={isUsing || isLoading}
              aria-label="Use this template to start your business plan"
            >
              <Download className={cn("w-4 h-4", isUsing && "animate-bounce")} />
              <span>{isUsing ? 'Using...' : 'Use Template'}</span>
            </Button>
          )}
        </div>
      </div>

      {/* Optional decorative gradient line */}
      <div className="mt-8 h-px bg-gradient-to-r from-transparent via-border to-transparent opacity-50" />
    </header>
  )
}
