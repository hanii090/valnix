'use client';

import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { ArrowRight, Play, Sparkles, Rocket, Target, Zap } from 'lucide-react';
import { useHeroAnimation } from '@/lib/gsap/animations';
import { Hero3D } from './Hero3D';
import { useState } from 'react';

export function HeroSection() {
  const heroRef = useHeroAnimation();
  const [ctaStatus, setCtaStatus] = useState('');

  return (
    <section
      ref={heroRef}
      className="relative min-h-screen flex items-center justify-center overflow-hidden bg-background"
    >
      {/* Enhanced Animated Background */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="gradient-ring absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[32rem] h-[32rem] bg-gradient-to-br from-[#F7A40015] via-[#FFB84D10] to-[#FFCC7010] rounded-full blur-3xl animate-pulse" />
        <div className="absolute top-1/4 right-1/4 w-80 h-80 bg-gradient-to-bl from-[#FFB84D15] to-transparent rounded-full blur-2xl animate-bounce" style={{ animationDuration: '3s' }} />
        <div className="absolute bottom-1/4 left-1/4 w-56 h-56 bg-gradient-to-tr from-[#FFCC7015] to-transparent rounded-full blur-2xl animate-bounce" style={{ animationDuration: '4s' }} />
        <div className="absolute top-1/2 right-1/3 w-32 h-32 bg-gradient-to-br from-primary/20 to-transparent rounded-full blur-xl animate-ping" style={{ animationDuration: '2s' }} />
      </div>

      <div className="relative z-10 container mx-auto px-4 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-8 items-center">
          <div className="text-center lg:text-left max-w-3xl mx-auto lg:mx-0">
          {/* Enhanced Badge */}
          <div className="inline-flex items-center px-6 py-3 mb-8 bg-gradient-to-r from-primary/10 to-primary/5 border border-primary/20 rounded-full text-sm font-medium text-primary backdrop-blur-sm shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
            <Sparkles className="w-4 h-4 mr-2 animate-pulse" />
            ✨ AI-powered business planning
          </div>

          {/* Enhanced Main Headline */}
          <h1 className="hero-title font-display heading-tight text-4xl md:text-6xl lg:text-7xl font-bold text-foreground mb-6 leading-tight">
            <span className="text-balance">
              AI-powered{' '}
              <span className="bg-gradient-to-r from-[#F7A400] via-[#FFB84D] to-[#FFCC70] bg-clip-text text-transparent animate-pulse">
                Business Planning
              </span>{' '}
              for{' '}
              <span className="bg-gradient-to-r from-primary via-primary/80 to-primary/60 bg-clip-text text-transparent">
                Founders
              </span>
            </span>
          </h1>

          {/* Description */}
          <p className="hero-description text-lg md:text-xl text-muted-foreground mb-8 text-balance max-w-2xl mx-auto leading-relaxed">
            Build winning business plans with AI. Get market analysis, financial projections, 
            and strategic insights to validate and grow your startup in minutes, not weeks.
          </p>

          {/* Enhanced CTA Buttons */}
          <div className="hero-buttons flex flex-col sm:flex-row items-center lg:justify-start justify-center gap-4 mb-12">
            <Button
              size="lg"
              className="group bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70 text-white border-0 shadow-xl hover:shadow-2xl transition-all duration-300 hover:-translate-y-1 hover:scale-105"
              asChild
            >
              <Link
                href="/auth/sign-up"
                onClick={() => setCtaStatus('Redirecting to sign up')}
              >
                <Rocket className="w-4 h-4 mr-2 group-hover:rotate-12 transition-transform" />
                Start Free
                <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
              </Link>
            </Button>
            <Button 
              size="lg" 
              variant="outline" 
              className="group bg-white/10 backdrop-blur-sm border-white/20 text-foreground hover:bg-white/20 hover:border-white/30 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1" 
              asChild
            >
              <Link href="/plan-gallery">
                <Target className="w-4 h-4 mr-2" />
                View Gallery
              </Link>
            </Button>
            <span aria-live="polite" className="sr-only">
              {ctaStatus}
            </span>
          </div>

          {/* Social Proof moved to <TrustedBy /> section below */}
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
