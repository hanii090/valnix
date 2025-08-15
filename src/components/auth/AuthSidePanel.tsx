"use client"

import { TESTIMONIALS, PLAN_LIMITS } from '@/lib/constants'
import Image from 'next/image'

/**
 * AuthSidePanel
 * Provides consistent trust & value messaging on auth pages.
 * Pulls dynamic plan data from PLAN_LIMITS to avoid hardcoded drift.
 */
export function AuthSidePanel() {
  const free = PLAN_LIMITS.free
  const testimonials = TESTIMONIALS.slice(0, 2)
  const logos = [
    { src: '/logos/yc.svg', alt: 'YC', w: 44 },
    { src: '/logos/stripe.svg', alt: 'Stripe', w: 70 },
    { src: '/logos/a16z.svg', alt: 'a16z', w: 56 },
  ]
  return (
    <aside className="hidden lg:flex flex-col justify-between rounded-2xl border border-white/10 bg-white/5 backdrop-blur-xl p-8 w-full max-w-sm shrink-0 relative overflow-hidden">
      <div className="absolute inset-0 pointer-events-none opacity-[0.08] bg-[radial-gradient(circle_at_80%_20%,var(--color-brand),transparent_70%)]" />
      <div className="space-y-8 relative z-10">
        <div>
          <h2 className="text-xl font-semibold mb-2 bg-gradient-to-r from-brand to-brand-light bg-clip-text text-transparent">Why Valnix?</h2>
          <p className="text-sm text-muted-foreground leading-relaxed">Ship investor‑ready planning artifacts in minutes instead of weeks using focused AI workflows.</p>
        </div>
        <div>
          <h3 className="text-sm font-semibold mb-3">Free Plan Includes</h3>
          <ul className="space-y-2 text-xs text-muted-foreground">
            <li className="flex items-start"><span className="mt-1 mr-2 h-1.5 w-1.5 rounded-full bg-brand" />{free.dailyLimit} AI generations / day</li>
            <li className="flex items-start"><span className="mt-1 mr-2 h-1.5 w-1.5 rounded-full bg-brand" />Access to {free.allowedTools.length} core tools</li>
            <li className="flex items-start"><span className="mt-1 mr-2 h-1.5 w-1.5 rounded-full bg-brand" />Community support</li>
            <li className="flex items-start"><span className="mt-1 mr-2 h-1.5 w-1.5 rounded-full bg-brand" />Lightweight PDF export</li>
          </ul>
        </div>
        <div className="space-y-5">
          {testimonials.map(t => (
            <div key={t.name} className="p-4 rounded-lg border border-white/10 bg-white/5">
              <p className="text-[13px] text-muted-foreground leading-relaxed mb-3">“{t.content.split('. ')[0]}.”</p>
              <div className="text-xs font-medium">
                <span className="text-foreground">{t.name}</span>
                <span className="text-muted-foreground"> — {t.role}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="mt-10 relative z-10">
        <p className="text-[10px] uppercase tracking-wider text-muted-foreground mb-3 font-semibold">Trusted By Builders</p>
        <div className="flex items-center gap-6 opacity-70">
          {logos.map(l => (
            <Image key={l.alt} src={l.src} alt={l.alt} width={l.w} height={24} className="h-6 w-auto" />
          ))}
        </div>
      </div>
    </aside>
  )
}

export default AuthSidePanel
