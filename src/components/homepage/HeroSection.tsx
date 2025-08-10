'use client';

import { Button } from '@/components/ui/button';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, Play } from 'lucide-react';
import { useHeroAnimation } from '@/lib/gsap/animations';
import { Hero3D } from './Hero3D';

export function HeroSection() {
  const heroRef = useHeroAnimation();

  return (
    <section
      ref={heroRef}
      className="relative min-h-screen flex items-center justify-center overflow-hidden bg-background"
    >
      {/* Animated Background */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="gradient-ring absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[28rem] h-[28rem] bg-gradient-to-br from-[#F7A40022] via-[#FFB84D1A] to-[#FFCC701A] rounded-full blur-3xl" />
        <div className="absolute top-1/4 right-1/4 w-64 h-64 bg-gradient-to-bl from-[#FFB84D1F] to-transparent rounded-full blur-2xl" />
        <div className="absolute bottom-1/4 left-1/4 w-48 h-48 bg-gradient-to-tr from-[#FFCC701F] to-transparent rounded-full blur-2xl" />
      </div>

      <div className="relative z-10 container mx-auto px-4 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-8 items-center">
          <div className="text-center lg:text-left max-w-3xl mx-auto lg:mx-0">
          {/* Badge */}
          <div className="inline-flex items-center px-4 py-2 mb-8 bg-card border border-border rounded-full text-sm text-muted-foreground">
            <span className="w-2 h-2 bg-primary rounded-full mr-2"></span>
            AI-powered business planning
          </div>

          {/* Main Headline */}
      <h1 className="hero-title font-display heading-tight text-4xl md:text-6xl lg:text-7xl font-bold text-foreground mb-6 leading-tight">
            <span className="text-balance">
              AI-powered{' '}
              <span className="bg-gradient-to-r from-[#F7A400] via-[#FFB84D] to-[#FFCC70] bg-clip-text text-transparent">
                Business Planning
              </span>{' '}
              for Founders
            </span>
          </h1>

          {/* Description */}
          <p className="hero-description text-lg md:text-xl text-muted-foreground mb-8 text-balance max-w-2xl mx-auto leading-relaxed">
            Build winning business plans with AI. Get market analysis, financial projections, 
            and strategic insights to validate and grow your startup in minutes, not weeks.
          </p>

          {/* CTA Buttons */}
          <div className="hero-buttons flex flex-col sm:flex-row items-center lg:justify-start justify-center gap-4 mb-12">
            <Button size="lg" className="group" asChild>
              <Link href="/auth/sign-up">
                Start Free
                <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
              </Link>
            </Button>
            <Button size="lg" variant="outline" className="group" asChild>
              <Link href="/plan-gallery">
                <Play className="w-4 h-4 mr-2" />
                View Gallery
              </Link>
            </Button>
          </div>

          {/* Social Proof */}
          <div className="flex flex-col items-center space-y-4 text-muted-foreground">
            <p className="text-sm">Trusted by 10,000+ founders worldwide</p>
            <div className="flex items-center space-x-8 opacity-70">
              <Image src="/globe.svg" alt="Globe" width={96} height={24} className="h-6 w-auto" />
              <Image src="/vercel.svg" alt="Vercel" width={96} height={24} className="h-6 w-auto" />
              <Image src="/next.svg" alt="Next.js" width={96} height={24} className="h-6 w-auto" />
              <Image src="/window.svg" alt="Window" width={96} height={24} className="h-6 w-auto" />
            </div>
          </div>
          </div>

          {/* 3D Visual */}
          <div className="hidden lg:flex justify-center">
            <Hero3D />
          </div>
        </div>
      </div>

      {/* Scroll Indicator */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce">
        <div className="w-6 h-10 border-2 border-muted-foreground/30 rounded-full flex justify-center">
          <div className="w-1 h-3 bg-muted-foreground/50 rounded-full mt-2"></div>
        </div>
      </div>
    </section>
  );
}
