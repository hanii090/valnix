'use client'

import { useEffect, useRef } from 'react'
import gsap from 'gsap'

type Tile = {
  title: string
  accent: string
}

const tiles: Tile[] = [
  { title: 'Competitor Insights', accent: '#F7A400' },
  { title: 'Market Sizing', accent: '#FFCC70' },
  { title: 'Pitch Deck', accent: '#F7A400' },
]

export function Feature3DTiles() {
  const refs = useRef<HTMLDivElement[]>([])

  useEffect(() => {
    refs.current.forEach((el, i) => {
      if (!el) return
      gsap.fromTo(
        el,
        { y: 24, opacity: 0 },
        { y: 0, opacity: 1, delay: i * 0.1 + 0.2, duration: 0.8, ease: 'power2.out' }
      )
    })
  }, [])

  return (
    <div className="hidden lg:grid grid-cols-3 gap-6">
      {tiles.map((t, i) => (
        <div
          key={t.title}
          ref={(el) => { if (el) refs.current[i] = el as HTMLDivElement }}
          className="relative h-48 rounded-3xl border border-white/10 bg-gradient-to-br from-[#0C0C0F] to-[#121218] overflow-hidden [transform-style:preserve-3d] group"
        >
          <div className="absolute -inset-8 blur-3xl opacity-30" style={{ background: `radial-gradient(60% 60% at 50% 50%, ${t.accent}33, transparent)` }} />
          <div className="absolute top-4 left-4 text-white/80 font-medium text-sm">{t.title}</div>
          <div className="absolute bottom-4 right-4 [transform:translateZ(40px)] px-3 py-1 rounded-full bg-white/5 border border-white/10 text-white/70 text-xs">3D</div>
          <div className="absolute inset-4 rounded-2xl bg-white/5 border border-white/10 group-hover:translate-y-[-4px] transition-transform" />
        </div>
      ))}
    </div>
  )
}
