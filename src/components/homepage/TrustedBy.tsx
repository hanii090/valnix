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
  const logos = [...LOGOS, ...LOGOS]
  return (
    <section className="py-12 bg-gradient-to-b from-background to-accent/10">
      <div className="container mx-auto px-4 lg:px-8">
        <div className="text-center mb-6" id="featured-heading">
          <h2 className="text-sm uppercase tracking-widest text-muted-foreground">
            As featured in
          </h2>
        </div>
        <div className="relative overflow-hidden" aria-labelledby="featured-heading">
          <div className="flex gap-6 animate-marquee" aria-hidden="true">
            {logos.map((l, idx) => (
              <a
                key={idx + l.alt}
                href={l.href}
                target="_blank"
                rel="noopener noreferrer nofollow"
                title={l.alt}
                className="group flex items-center justify-center py-2 px-4 rounded-xl bg-card/40 border border-border/70 hover:border-border transition-colors"
              >
                <div
                  className="relative grayscale group-hover:grayscale-0 opacity-80 group-hover:opacity-100 transition-all duration-200"
                  style={{ width: l.width, height: 20 }}
                >
                  <Image src={l.src} alt={l.alt} fill className="object-contain" />
                </div>
              </a>
            ))}
          </div>
        </div>
      </div>
      <style jsx>{`
        @keyframes marquee {
          from { transform: translateX(0); }
          to { transform: translateX(-50%); }
        }
        .animate-marquee {
          width: 200%;
          animation: marquee 30s linear infinite;
        }
        @media (prefers-reduced-motion: reduce) {
          .animate-marquee {
            animation: none;
          }
        }
      `}</style>
    </section>
  )
}
