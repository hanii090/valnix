'use client'

import { TemplateHeader } from '@/components/ui/template-header'

interface TemplatePageClientProps {
  title: string
  category: string
  description: string
}

export function TemplatePageClient({ title, category, description }: TemplatePageClientProps) {
  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title,
        text: description,
        url: window.location.href,
      }).catch(console.error)
    } else {
      // Fallback: copy to clipboard
      navigator.clipboard.writeText(window.location.href).then(() => {
        alert('Link copied to clipboard!')
      }).catch(console.error)
    }
  }

  const handleCopy = () => {
    navigator.clipboard.writeText(window.location.href).then(() => {
      alert('Link copied to clipboard!')
    }).catch(console.error)
  }

  const handleUseTemplate = () => {
    // Navigate to dashboard or tools page to use the template
    window.location.href = '/dashboard'
  }

  return (
    <TemplateHeader
      title={title}
      category={category}
      description={description}
      onShare={handleShare}
      onCopy={handleCopy}
      onUseTemplate={handleUseTemplate}
    />
  )
}
