'use client'

import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Star, CheckCircle, Quote } from 'lucide-react'
import { TESTIMONIALS } from '@/lib/constants'
import { useRef, useEffect } from 'react'

// Define GSAP interface
interface GSAP {
  fromTo: (target: Element[], fromVars: object, toVars: object) => void;
}

interface WindowWithGSAP extends Window {
  gsap?: GSAP;
}

export function TestimonialsSection() {
  const sectionRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (sectionRef.current && typeof window !== 'undefined') {
      const gsap = (window as WindowWithGSAP).gsap
      if (gsap) {
        // Convert HTMLCollection to Array
        const children = Array.from(sectionRef.current.children)
        gsap.fromTo(children, 
          { opacity: 0, y: 50 },
          { 
            opacity: 1, 
            y: 0, 
            duration: 0.8, 
            stagger: 0.2, 
            ease: "power2.out",
            scrollTrigger: {
              trigger: sectionRef.current,
              start: "top 80%",
              end: "bottom 20%",
              toggleActions: "play none none reverse"
            }
          }
        )
      }
    }
  }, [])

  return (
    <section className="py-24 bg-gradient-to-br from-background via-background to-muted/20">
      <div className="container mx-auto px-4 lg:px-8">
        {/* Header */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 px-6 py-3 mb-6 bg-gradient-to-r from-primary/10 to-primary/5 border border-primary/20 rounded-full text-sm font-medium text-primary backdrop-blur-sm">
            <Quote className="w-4 h-4" />
            ✨ Real Success Stories
          </div>
          <h2 className="text-4xl md:text-5xl font-bold text-foreground mb-6 bg-gradient-to-r from-foreground to-foreground/80 bg-clip-text text-transparent">
            Trusted by Founders Worldwide
          </h2>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto leading-relaxed">
            Join thousands of entrepreneurs who have used Valnix to build successful businesses, 
            secure funding, and scale their operations.
          </p>
        </div>

        {/* Testimonials Grid */}
        <div ref={sectionRef} className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-7xl mx-auto">
          {TESTIMONIALS.map((testimonial, index) => (
            <Card 
              key={index} 
              className="group p-8 hover:shadow-2xl transition-all duration-500 hover:-translate-y-2 border-0 bg-gradient-to-br from-card/80 to-card/40 backdrop-blur-sm rounded-3xl"
            >
              <div className="space-y-6">
                {/* Rating */}
                <div className="flex items-center gap-1">
                  {Array.from({ length: testimonial.rating }).map((_, i) => (
                    <Star key={i} className="w-5 h-5 fill-yellow-400 text-yellow-400" />
                  ))}
                  <span className="text-sm text-muted-foreground ml-2">
                    {testimonial.rating}/5
                  </span>
                </div>

                {/* Quote */}
                <div className="relative">
                  <Quote className="w-8 h-8 text-primary/20 absolute -top-2 -left-2" />
                  <blockquote className="text-muted-foreground leading-relaxed italic">
                    &ldquo;{testimonial.content}&rdquo;
                  </blockquote>
                </div>

                {/* Author */}
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-gradient-to-br from-primary/20 to-primary/10 rounded-full flex items-center justify-center">
                    <span className="text-lg font-semibold text-primary">
                      {testimonial.name.split(' ').map(n => n[0]).join('')}
                    </span>
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="font-semibold text-foreground">{testimonial.name}</h4>
                      {testimonial.verified && (
                        <CheckCircle className="w-4 h-4 text-green-500" />
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground">{testimonial.role}</p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(testimonial.date).toLocaleDateString('en-US', { 
                        month: 'short', 
                        year: 'numeric' 
                      })}
                    </p>
                  </div>
                </div>

                {/* Helpful Badge */}
                <div className="flex justify-between items-center pt-4 border-t border-border/20">
                  <Badge variant="outline" className="text-xs bg-green-50 text-green-700 border-green-200">
                    Verified customer
                  </Badge>
                  <div className="text-xs text-muted-foreground">
                    Verified customer
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>

        {/* Stats */}
        <div className="mt-20 text-center">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 max-w-4xl mx-auto">
            <div className="text-center">
              <div className="text-3xl md:text-4xl font-bold text-primary mb-2">10,000+</div>
              <div className="text-muted-foreground">Business Plans Created</div>
            </div>
            <div className="text-center">
              <div className="text-3xl md:text-4xl font-bold text-primary mb-2">$50M+</div>
              <div className="text-muted-foreground">Funding Raised</div>
            </div>
            <div className="text-center">
              <div className="text-3xl md:text-4xl font-bold text-primary mb-2">500+</div>
              <div className="text-muted-foreground">Successful Launches</div>
            </div>
            <div className="text-center">
              <div className="text-3xl md:text-4xl font-bold text-primary mb-2">4.9/5</div>
              <div className="text-muted-foreground">Customer Rating</div>
            </div>
          </div>
        </div>

        {/* CTA */}
        <div className="text-center mt-16">
          <Card className="max-w-2xl mx-auto p-8 border-0 bg-gradient-to-r from-primary/10 to-primary/5 backdrop-blur-sm">
            <h3 className="text-2xl font-bold mb-4 text-foreground">Ready to Join Them?</h3>
            <p className="text-muted-foreground mb-6">
              Start building your business plan today with AI-powered insights and expert guidance.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button 
                onClick={() => window.location.href = '/sign-up'}
                className="px-8 py-3 bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70 text-white rounded-xl font-medium transition-all duration-300 hover:scale-105 shadow-lg hover:shadow-xl"
              >
                Get Started Free
              </button>
              <button 
                onClick={() => window.location.href = '/pricing'}
                className="px-8 py-3 border border-primary/20 text-primary rounded-xl font-medium hover:bg-primary/10 transition-all duration-300"
              >
                View Plans
              </button>
            </div>
          </Card>
        </div>
      </div>
    </section>
  )
}
