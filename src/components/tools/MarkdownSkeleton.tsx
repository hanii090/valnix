'use client'

import React from 'react'

export function MarkdownSkeleton({ lines = 12 }: { lines?: number }) {
  return (
    <div className="space-y-3 animate-pulse" aria-hidden>
      {Array.from({ length: lines }).map((_, i) => (
        <div
          key={i}
          className={
            'h-4 rounded bg-muted/60 ' +
            (i % 6 === 0 ? 'w-2/3' : i % 5 === 0 ? 'w-5/6' : 'w-full')
          }
        />
      ))}
      <div className="h-4 w-1/2 rounded bg-muted/60" />
    </div>
  )
}

export default MarkdownSkeleton
