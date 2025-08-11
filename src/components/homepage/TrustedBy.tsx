"use client"

import Image from 'next/image'

// Brand strip with external links (using current bundled assets)
const LOGOS: Array<{ alt: string; src: string; width: number; href: string }> = [
  { alt: 'Y Combinator', src: '/logos/yc.svg', width: 88, href: 'https://www.ycombinator.com/' },
  { alt: 'Sequoia Capital', src: '/logos/sequoia.svg', width: 112, href: 'https://www.sequoiacap.com/' },
  { alt: 'Andreessen Horowitz (a16z)', src: '/logos/a16z.svg', width: 88, href: 'https://a16z.com/' },
  { alt: 'Amazon Web Services', src: '/logos/aws.svg', width: 84, href: 'https://aws.amazon.com/' },
  { alt: 'Stripe', src: '/logos/stripe.svg', width: 92, href: 'https://stripe.com/' },
]

export function TrustedBy() {
  return (
    <section className="py-12 bg-gradient-to-b from-background to-accent/10">
      <div className="container mx-auto px-4 lg:px-8">
        <div className="text-center mb-6" aria-label="Trusted by">
          <p className="text-sm uppercase tracking-widest text-muted-foreground">Trusted by founders and teams</p>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-6 items-center justify-center">
          {LOGOS.map((l) => (
            <a
              key={l.alt}
              href={l.href}
              target="_blank"
              rel="noopener noreferrer nofollow"
              title={l.alt}
              className="group flex items-center justify-center py-2 px-4 rounded-xl bg-card/40 border border-border/70 hover:border-border transition-colors"
            >
              <div className="relative grayscale group-hover:grayscale-0 opacity-80 group-hover:opacity-100 transition-all duration-200" style={{ width: l.width, height: 20 }}>
                <Image src={l.src} alt={l.alt} fill className="object-contain" />
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  )
}
