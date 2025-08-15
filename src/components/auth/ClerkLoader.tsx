"use client"

import { useEffect, useState } from 'react'

/**
 * Displays a small brand-colored progress bar at the top while Clerk mounts/hydrates.
 * Auto-hides after ~800ms or on next paint if earlier.
 */
export function ClerkLoader() {
  const [show, setShow] = useState(true)
  useEffect(() => {
    const t = requestAnimationFrame(() => {
      // second frame to ensure render
      setTimeout(() => setShow(false), 800)
    })
    return () => cancelAnimationFrame(t)
  }, [])
  if (!show) return null
  return (
    <div className="fixed top-0 left-0 right-0 z-[60] pointer-events-none">
      <div className="h-0.5 w-full bg-gradient-to-r from-brand via-brand-light to-brand animate-[pulse_1.4s_ease-in-out_infinite]" />
    </div>
  )
}

export default ClerkLoader
