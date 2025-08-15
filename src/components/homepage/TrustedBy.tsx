"use client"

import Image from 'next/image'

// Brand strip with external links (using current bundled assets)
const LOGOS: Array<{ alt: string; src: string; width: number; href: string }> = [
  { alt: 'Y Combinator', src: '/logos/yc.svg', width: 88, href: 'https://www.ycombinator.com/' },
  { alt: 'Sequoia Capital', src: '/logos/sequoia.svg', width: 112, href: 'https://www.sequoiacap.com/' },
  { alt: 'Andreessen Horowitz (a16z)', src: '/logos/a16z.svg', width: 88, href: 'https://a16z.com/' },
  { alt: 'Amazon Web Services', src: '/logos/aws.svg', width: 84, href: 'https://aws.amazon.com/' },
]

export function TrustedBy() {
  return (
    <section className="py-12 bg-gradient-to-b from-background to-accent/10">
      <div className="container mx-auto px-4 lg:px-8">
        <div className="text-center mb-6" aria-label="As featured in">
          <p className="text-sm uppercase tracking-widest text-muted-foreground">
            As featured in
          </p>
        </div>
        <div className="relative overflow-hidden">
          <div className="flex gap-6 animate-marquee" aria-hidden="true">
            {/* Render logos twice for seamless marquee effect */}
            {[...LOGOS, ...LOGOS].map((logo, idx) => (
              <a
                key={`${logo.alt}-${idx}`}
                href={logo.href}
                target="_blank"
                rel="noopener noreferrer nofollow"
                title={logo.alt}
                className="group flex items-center justify-center py-2 px-4 rounded-xl bg-card/40 border border-border/70 hover:border-border transition-colors"
              >
                <div
                  className="relative grayscale group-hover:grayscale-0 opacity-80 group-hover:opacity-100 transition-all duration-200"
                  style={{ width: logo.width, height: 20 }}
                >
                  <Image src={logo.src} alt={logo.alt} fill className="object-contain" />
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
      `}</style>
    </section>
  )
}
