"use client"

import Image from 'next/image'

// Simple brand-strip; replace src with real logos when available
const LOGOS = [
  { alt: 'YC', src: '/logos/yc.svg', width: 88 },
  { alt: 'Sequoia', src: '/logos/sequoia.svg', width: 112 },
  { alt: 'a16z', src: '/logos/a16z.svg', width: 88 },
  { alt: 'AWS', src: '/logos/aws.svg', width: 84 },
  { alt: 'Stripe', src: '/logos/stripe.svg', width: 92 },
]

export function TrustedBy() {
  return (
    <section className="py-12 bg-gradient-to-b from-background to-accent/10">
      <div className="container mx-auto px-4 lg:px-8">
        <div className="text-center mb-6" aria-label="Trusted by">
          <p className="text-sm uppercase tracking-widest text-muted-foreground">Trusted by founders and teams</p>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-6 items-center justify-center opacity-90">
          {LOGOS.map((l) => (
            <div key={l.alt} className="flex items-center justify-center py-2 px-4 rounded-xl bg-card/40 border border-border">
              <div className="relative" style={{ width: l.width, height: 20 }}>
                <Image src={l.src} alt={l.alt} fill className="object-contain opacity-80" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
