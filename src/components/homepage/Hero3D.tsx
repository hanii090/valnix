'use client'

import { useEffect, useRef } from 'react'
import gsap from 'gsap'

export function Hero3D() {
  const containerRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    const el = containerRef.current
    if (!el) return

    // Subtle float animation
    const tl = gsap.timeline({ repeat: -1, yoyo: true })
    tl.to(el, { y: -8, rotateZ: -0.5, duration: 2.5, ease: 'sine.inOut' })
      .to(el, { y: 0, rotateZ: 0.5, duration: 2.5, ease: 'sine.inOut' })

    // Parallax tilt on pointer
    const handleMove = (e: MouseEvent) => {
      const rect = el.getBoundingClientRect()
      const cx = rect.left + rect.width / 2
      const cy = rect.top + rect.height / 2
      const dx = (e.clientX - cx) / rect.width
      const dy = (e.clientY - cy) / rect.height
      gsap.to(el, { rotateX: dy * -10, rotateY: dx * 10, duration: 0.4, ease: 'sine.out', transformPerspective: 800, transformOrigin: 'center' })
    }
    const reset = () => gsap.to(el, { rotateX: 0, rotateY: 0, duration: 0.6, ease: 'sine.out' })
    el.addEventListener('mousemove', handleMove)
    el.addEventListener('mouseleave', reset)
    return () => {
      el.removeEventListener('mousemove', handleMove)
      el.removeEventListener('mouseleave', reset)
      tl.kill()
    }
  }, [])

  return (
    <div className="hidden lg:block perspective-[1200px]">
      <div ref={containerRef} className="relative w-[520px] h-[420px] mx-auto [transform-style:preserve-3d]">
        {/* Back glow */}
        <div className="absolute -inset-8 bg-gradient-to-br from-[#F7A40033] to-[#FFCC7033] blur-3xl rounded-[40px]" />

        {/* 3D stacked cards */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="relative w-[420px] h-[300px]">
            {/* Layer 1 */}
            <div className="absolute inset-0 rounded-3xl bg-gradient-to-br from-[#141418] to-[#0C0C0F] border border-white/10 shadow-2xl" style={{ transform: 'translateZ(-60px) rotateX(12deg) rotateY(-14deg)' }} />
            {/* Layer 2 */}
            <div className="absolute inset-0 rounded-3xl bg-gradient-to-br from-[#1A1A1F] to-[#0C0C0F] border border-white/10 shadow-2xl" style={{ transform: 'translateZ(-30px) rotateX(8deg) rotateY(-10deg)' }} />
            {/* Layer 3 content */}
            <div className="absolute inset-0 rounded-3xl bg-gradient-to-br from-[#0C0C0F] to-[#101014] border border-white/10 shadow-2xl overflow-hidden" style={{ transform: 'translateZ(0px) rotateX(4deg) rotateY(-6deg)' }}>
              {/* Accent ring */}
              <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-gradient-to-br from-[#F7A400] to-[#FFCC70] blur-3xl opacity-20" />
              {/* Mock UI blocks */}
              <div className="p-8 space-y-4">
                <div className="h-10 w-40 rounded-xl bg-gradient-to-r from-[#F7A400] to-[#FFCC70]" />
                <div className="h-4 w-72 rounded-lg bg-white/10" />
                <div className="grid grid-cols-3 gap-3 pt-2">
                  <div className="h-20 rounded-2xl bg-white/5 border border-white/10" />
                  <div className="h-20 rounded-2xl bg-white/5 border border-white/10" />
                  <div className="h-20 rounded-2xl bg-white/5 border border-white/10" />
                </div>
                <div className="h-36 rounded-2xl bg-white/5 border border-white/10" />
              </div>
            </div>
          </div>
        </div>

        {/* Floating badge */}
        <div className="absolute -left-6 top-8 [transform:translateZ(40px)]">
          <div className="px-3 py-2 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md text-xs text-white/80">AI Generated</div>
        </div>

        {/* Floating pill */}
        <div className="absolute -right-4 bottom-10 [transform:translateZ(60px)]">
          <div className="px-4 py-2 rounded-full bg-gradient-to-r from-[#F7A400] to-[#FFCC70] text-black text-xs font-semibold shadow-lg">Market Insights</div>
        </div>
      </div>
    </div>
  )
}
