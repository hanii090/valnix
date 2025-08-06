import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';

export const useGSAPAnimation = () => {
  const elementRef = useRef<HTMLElement>(null);

  // Fade in animation
  const fadeIn = (element?: HTMLElement, duration = 0.6, delay = 0) => {
    const target = element || elementRef.current;
    if (target) {
      gsap.fromTo(
        target,
        { opacity: 0, y: 30 },
        { opacity: 1, y: 0, duration, delay, ease: 'power2.out' }
      );
    }
  };

  // Scale in animation
  const scaleIn = (element?: HTMLElement, duration = 0.6, delay = 0) => {
    const target = element || elementRef.current;
    if (target) {
      gsap.fromTo(
        target,
        { opacity: 0, scale: 0.8 },
        { opacity: 1, scale: 1, duration, delay, ease: 'back.out(1.7)' }
      );
    }
  };

  // Slide in from left
  const slideInLeft = (element?: HTMLElement, duration = 0.6, delay = 0) => {
    const target = element || elementRef.current;
    if (target) {
      gsap.fromTo(
        target,
        { opacity: 0, x: -50 },
        { opacity: 1, x: 0, duration, delay, ease: 'power2.out' }
      );
    }
  };

  // Slide in from right
  const slideInRight = (element?: HTMLElement, duration = 0.6, delay = 0) => {
    const target = element || elementRef.current;
    if (target) {
      gsap.fromTo(
        target,
        { opacity: 0, x: 50 },
        { opacity: 1, x: 0, duration, delay, ease: 'power2.out' }
      );
    }
  };

  // Stagger animation for multiple elements
  const staggerAnimation = (
    selector: string,
    duration = 0.6,
    stagger = 0.2,
    animationType: 'fadeIn' | 'scaleIn' | 'slideUp' = 'fadeIn'
  ) => {
    const elements = gsap.utils.toArray(selector);
    
    switch (animationType) {
      case 'fadeIn':
        gsap.fromTo(
          elements,
          { opacity: 0, y: 30 },
          { opacity: 1, y: 0, duration, stagger, ease: 'power2.out' }
        );
        break;
      case 'scaleIn':
        gsap.fromTo(
          elements,
          { opacity: 0, scale: 0.8 },
          { opacity: 1, scale: 1, duration, stagger, ease: 'back.out(1.7)' }
        );
        break;
      case 'slideUp':
        gsap.fromTo(
          elements,
          { opacity: 0, y: 50 },
          { opacity: 1, y: 0, duration, stagger, ease: 'power2.out' }
        );
        break;
    }
  };

  return {
    elementRef,
    fadeIn,
    scaleIn,
    slideInLeft,
    slideInRight,
    staggerAnimation,
  };
};

// Hero background animation
export const useHeroAnimation = () => {
  const heroRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (heroRef.current) {
      // Animate background gradient
      gsap.to('.gradient-ring', {
        rotation: 360,
        duration: 20,
        repeat: -1,
        ease: 'none',
      });

      // Animate hero content
      const tl = gsap.timeline();
      tl.fromTo(
        '.hero-title',
        { opacity: 0, y: 50 },
        { opacity: 1, y: 0, duration: 1, ease: 'power2.out' }
      )
        .fromTo(
          '.hero-description',
          { opacity: 0, y: 30 },
          { opacity: 1, y: 0, duration: 0.8, ease: 'power2.out' },
          '-=0.5'
        )
        .fromTo(
          '.hero-buttons',
          { opacity: 0, y: 20 },
          { opacity: 1, y: 0, duration: 0.6, ease: 'power2.out' },
          '-=0.3'
        );
    }
  }, []);

  return heroRef;
};

// Navbar animation
export const useNavbarAnimation = () => {
  const navRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (navRef.current) {
      gsap.fromTo(
        navRef.current,
        { opacity: 0, y: -20 },
        { opacity: 1, y: 0, duration: 0.6, ease: 'power2.out' }
      );
    }
  }, []);

  return navRef;
};

// Card hover animations
export const useCardHoverAnimation = () => {
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const card = cardRef.current;
    if (!card) return;

    const handleMouseEnter = () => {
      gsap.to(card, {
        scale: 1.05,
        y: -10,
        duration: 0.3,
        ease: 'power2.out',
      });
    };

    const handleMouseLeave = () => {
      gsap.to(card, {
        scale: 1,
        y: 0,
        duration: 0.3,
        ease: 'power2.out',
      });
    };

    card.addEventListener('mouseenter', handleMouseEnter);
    card.addEventListener('mouseleave', handleMouseLeave);

    return () => {
      card.removeEventListener('mouseenter', handleMouseEnter);
      card.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, []);

  return cardRef;
};

// Scroll-triggered animations
export const useScrollAnimation = (
  animationType: 'fadeIn' | 'slideUp' | 'scaleIn' = 'fadeIn',
  threshold = 0.1
) => {
  const elementRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const element = elementRef.current;
    if (!element) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            switch (animationType) {
              case 'fadeIn':
                gsap.fromTo(
                  entry.target,
                  { opacity: 0, y: 30 },
                  { opacity: 1, y: 0, duration: 0.8, ease: 'power2.out' }
                );
                break;
              case 'slideUp':
                gsap.fromTo(
                  entry.target,
                  { opacity: 0, y: 50 },
                  { opacity: 1, y: 0, duration: 0.8, ease: 'power2.out' }
                );
                break;
              case 'scaleIn':
                gsap.fromTo(
                  entry.target,
                  { opacity: 0, scale: 0.8 },
                  { opacity: 1, scale: 1, duration: 0.8, ease: 'back.out(1.7)' }
                );
                break;
            }
          }
        });
      },
      { threshold }
    );

    observer.observe(element);

    return () => observer.disconnect();
  }, [animationType, threshold]);

  return elementRef;
};
