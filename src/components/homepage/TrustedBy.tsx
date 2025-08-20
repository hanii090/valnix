"use client"

import Image from 'next/image'

// Two critical logos inlined as tiny SVGs (fast, no request)
const INLINE_SVGS: Array<{ alt: string; svg: string; href: string; width: number }> = [
  {
    alt: 'Y Combinator',
    width: 88,
    href: 'https://www.ycombinator.com/',
    svg: '<svg viewBox="0 0 400 400" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Y Combinator"><rect width="400" height="400" rx="80" fill="#F26623"/><path fill="#fff" d="M177 105h46l69 164h-38l-20-50h-71l-20 50h-37l71-164Zm45 89-25-61-25 61h50Z"/></svg>'
  },
  {
    alt: 'Stripe',
    width: 90,
    href: 'https://stripe.com/',
    svg: '<svg viewBox="0 0 144 144" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Stripe"><rect width="144" height="144" rx="32" fill="#635BFF"/><path fill="#fff" d="M94.9 63.4c0-10.7-5.2-18.1-15-18.1-6.3 0-10.5 3.5-12.3 6h-.2V33.6L55 36.3v70.8l12.4-2.7V89.6h.2c1.9 2.4 5.3 5.5 11.7 5.5 9.9 0 15.6-7.8 15.6-18.5v-13.2Zm-12.8 13.8c-3.9 0-6.9-1.4-8.7-4.1h-.2V64.1c1.8-2.5 4.8-4.2 8.7-4.2 5.7 0 9 4.4 9 10.8 0 6.5-3.3 10.9-8.8 10.9ZM51.2 46.2 38.8 49v54.7l12.4-2.7V46.2Z"/></svg>'
  }
]

// External or local logos (remote optimized by next/image). Keep widths minimal.
const LOGOS: Array<{ alt: string; src: string; width: number; href: string }> = [
  { alt: 'Sequoia Capital', src: 'https://logo.clearbit.com/sequoiacap.com', width: 112, href: 'https://www.sequoiacap.com/' },
  { alt: 'Andreessen Horowitz (a16z)', src: 'https://logo.clearbit.com/a16z.com', width: 88, href: 'https://a16z.com/' },
  { alt: 'Amazon Web Services', src: 'https://logo.clearbit.com/aws.amazon.com', width: 84, href: 'https://aws.amazon.com/' },
  { alt: 'OpenAI', src: 'https://logo.clearbit.com/openai.com', width: 90, href: 'https://openai.com/' },
]

export function TrustedBy() {
  return (
    <section className="py-12 bg-gradient-to-b from-background to-accent/10">
      <div className="container mx-auto px-4 lg:px-8">
        <div className="text-center mb-6" aria-label="As featured in">
          <p className="text-sm uppercase tracking-widest text-muted-foreground">
            Trusted by founders & platforms
          </p>
        </div>
  <div className="relative overflow-hidden marquee" role="region" aria-label="Company logos marquee">
          {/* Edge fade overlays */}
          <div className="pointer-events-none absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-background to-transparent z-10" aria-hidden="true" />
          <div className="pointer-events-none absolute inset-y-0 right-0 w-24 bg-gradient-to-l from-background to-transparent z-10" aria-hidden="true" />
          <div className="flex gap-6 animate-marquee will-change-transform" aria-hidden="true">
            {/* Inline critical SVGs (duplicated for loop continuity) */}
            {[...INLINE_SVGS, ...INLINE_SVGS].map((logo, idx) => (
              <a
                key={`inline-${logo.alt}-${idx}`}
                href={logo.href}
                target="_blank"
                rel="noopener noreferrer nofollow"
                aria-label={logo.alt}
                className="group flex items-center justify-center py-2 px-4 rounded-xl bg-card/30 border border-border/50 hover:border-border transition-colors backdrop-blur-sm shadow-sm hover:shadow-md"
                style={{ width: logo.width + 32 }}
                dangerouslySetInnerHTML={{ __html: logo.svg }}
              />
            ))}
            {/* External/logo asset images duplicated */}
            {[...LOGOS, ...LOGOS].map((logo, idx) => (
              <a
                key={`${logo.alt}-${idx}`}
                href={logo.href}
                target="_blank"
                rel="noopener noreferrer nofollow"
                aria-label={logo.alt}
                className="group flex items-center justify-center py-2 px-4 rounded-xl bg-card/30 border border-border/50 hover:border-border transition-colors backdrop-blur-sm shadow-sm hover:shadow-md"
              >
                <span className="sr-only">{logo.alt}</span>
                <div
                  className="relative opacity-85 group-hover:opacity-100 transition-opacity duration-200"
                  style={{ width: logo.width, height: 28 }}
                >
                  <Image src={logo.src} alt={logo.alt} fill className="object-contain" sizes="(max-width:768px) 80px, 100px" loading="lazy" />
                </div>
              </a>
            ))}
          </div>
        </div>
      </div>
      <style jsx>{`
        @keyframes marquee {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        .animate-marquee { width: 200%; animation: marquee 28s linear infinite; }
        /* Pause animation on hover or focus within for better UX */
        .marquee:hover .animate-marquee,
        .marquee:focus-within .animate-marquee { animation-play-state: paused; }
        @media (hover: none) {
          /* Mobile devices: slightly slower */
          .animate-marquee { animation-duration: 36s; }
        }
        @media (prefers-reduced-motion: reduce) {
          .animate-marquee { animation: none; transform: translateX(0); }
        }
      `}</style>
    </section>
  )
}
