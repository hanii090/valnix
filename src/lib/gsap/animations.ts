import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';

export const useGSAPAnimation = () => {
  const elementRef = useRef<HTMLDivElement>(null);

  // Enhanced fade in animation with better easing
  const fadeIn = (element?: HTMLElement | HTMLDivElement, duration = 0.8, delay = 0) => {
    const target = element || elementRef.current;
    if (target) {
      gsap.fromTo(
        target,
        { 
          opacity: 0, 
          y: 40,
          scale: 0.95 
        },
        { 
          opacity: 1, 
          y: 0,
          scale: 1,
          duration, 
          delay, 
          ease: 'power3.out' 
        }
      );
    }
  };

  // Enhanced scale in animation
  const scaleIn = (element?: HTMLElement | HTMLDivElement, duration = 0.8, delay = 0) => {
    const target = element || elementRef.current;
    if (target) {
      gsap.fromTo(
        target,
        { 
          opacity: 0, 
          scale: 0.8,
          rotation: -5 
        },
        { 
          opacity: 1, 
          scale: 1,
          rotation: 0,
          duration, 
          delay, 
          ease: 'back.out(1.4)' 
        }
      );
    }
  };

  // Enhanced slide animations
  const slideInLeft = (element?: HTMLElement | HTMLDivElement, duration = 0.8, delay = 0) => {
    const target = element || elementRef.current;
    if (target) {
      gsap.fromTo(
        target,
        { 
          opacity: 0, 
          x: -60,
          scale: 0.95 
        },
        { 
          opacity: 1, 
          x: 0,
          scale: 1,
          duration, 
          delay, 
          ease: 'power3.out' 
        }
      );
    }
  };

  const slideInRight = (element?: HTMLElement | HTMLDivElement, duration = 0.8, delay = 0) => {
    const target = element || elementRef.current;
    if (target) {
      gsap.fromTo(
        target,
        { 
          opacity: 0, 
          x: 60,
          scale: 0.95 
        },
        { 
          opacity: 1, 
          x: 0,
          scale: 1,
          duration, 
          delay, 
          ease: 'power3.out' 
        }
      );
    }
  };

  // Enhanced stagger animation
  const staggerAnimation = (
    selector: string,
    duration = 0.8,
    stagger = 0.15,
    animationType: 'fadeIn' | 'scaleIn' | 'slideUp' | 'slideInLeft' | 'slideInRight' = 'fadeIn'
  ) => {
    const elements = gsap.utils.toArray(selector);
    
    switch (animationType) {
      case 'fadeIn':
        gsap.fromTo(
          elements,
          { 
            opacity: 0, 
            y: 50,
            scale: 0.9 
          },
          { 
            opacity: 1, 
            y: 0,
            scale: 1,
            duration, 
            stagger, 
            ease: 'power3.out' 
          }
        );
        break;
      case 'scaleIn':
        gsap.fromTo(
          elements,
          { 
            opacity: 0, 
            scale: 0.7,
            rotation: -10 
          },
          { 
            opacity: 1, 
            scale: 1,
            rotation: 0,
            duration, 
            stagger, 
            ease: 'back.out(1.4)' 
          }
        );
        break;
      case 'slideUp':
        gsap.fromTo(
          elements,
          { 
            opacity: 0, 
            y: 80,
            scale: 0.9 
          },
          { 
            opacity: 1, 
            y: 0,
            scale: 1,
            duration, 
            stagger, 
            ease: 'power3.out' 
          }
        );
        break;
      case 'slideInLeft':
        gsap.fromTo(
          elements,
          { 
            opacity: 0, 
            x: -80,
            scale: 0.9 
          },
          { 
            opacity: 1, 
            x: 0,
            scale: 1,
            duration, 
            stagger, 
            ease: 'power3.out' 
          }
        );
        break;
      case 'slideInRight':
        gsap.fromTo(
          elements,
          { 
            opacity: 0, 
            x: 80,
            scale: 0.9 
          },
          { 
            opacity: 1, 
            x: 0,
            scale: 1,
            duration, 
            stagger, 
            ease: 'power3.out' 
          }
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

// Enhanced Hero background animation
export const useHeroAnimation = () => {
  const heroRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (heroRef.current) {
      // Enhanced background gradient animation
      gsap.to('.gradient-ring', {
        rotation: 360,
        duration: 25,
        repeat: -1,
        ease: 'none',
      });

      // Enhanced hero content animation timeline
      const tl = gsap.timeline();
      tl.fromTo(
        '.hero-title',
        { 
          opacity: 0, 
          y: 60,
          scale: 0.9 
        },
        { 
          opacity: 1, 
          y: 0,
          scale: 1,
          duration: 1.2, 
          ease: 'power3.out' 
        }
      )
        .fromTo(
          '.hero-description',
          { 
            opacity: 0, 
            y: 40,
            scale: 0.95 
          },
          { 
            opacity: 1, 
            y: 0,
            scale: 1,
            duration: 1, 
            ease: 'power3.out' 
          },
          '-=0.6'
        )
        .fromTo(
          '.hero-buttons',
          { 
            opacity: 0, 
            y: 30,
            scale: 0.9 
          },
          { 
            opacity: 1, 
            y: 0,
            scale: 1,
            duration: 0.8, 
            ease: 'back.out(1.4)' 
          },
          '-=0.4'
        );
    }
  }, []);

  return heroRef;
};

// Enhanced Navbar animation
export const useNavbarAnimation = () => {
  const navRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (navRef.current) {
      gsap.fromTo(
        navRef.current,
        { 
          opacity: 0, 
          y: -30,
          scale: 0.98 
        },
        { 
          opacity: 1, 
          y: 0,
          scale: 1,
          duration: 0.8, 
          ease: 'power3.out' 
        }
      );
    }
  }, []);

  return navRef;
};

// Enhanced Card hover animations
export const useCardHoverAnimation = () => {
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const card = cardRef.current;
    if (!card) return;

    const handleMouseEnter = () => {
      gsap.to(card, {
        scale: 1.05,
        y: -8,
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

// Enhanced Scroll-triggered animations with Intersection Observer
export const useScrollAnimation = (
  animationType: 'fadeIn' | 'slideUp' | 'scaleIn' = 'fadeIn',
  threshold = 0.1
) => {
  const elementRef = useRef<HTMLDivElement>(null);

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
                  { 
                    opacity: 0, 
                    y: 50,
                    scale: 0.95 
                  },
                  { 
                    opacity: 1, 
                    y: 0,
                    scale: 1,
                    duration: 1, 
                    ease: 'power3.out' 
                  }
                );
                break;
              case 'slideUp':
                gsap.fromTo(
                  entry.target,
                  { 
                    opacity: 0, 
                    y: 80,
                    scale: 0.9 
                  },
                  { 
                    opacity: 1, 
                    y: 0,
                    scale: 1,
                    duration: 1, 
                    ease: 'power3.out' 
                  }
                );
                break;
              case 'scaleIn':
                gsap.fromTo(
                  entry.target,
                  { 
                    opacity: 0, 
                    scale: 0.7,
                    rotation: -5 
                  },
                  { 
                    opacity: 1, 
                    scale: 1,
                    rotation: 0,
                    duration: 1, 
                    ease: 'back.out(1.4)' 
                  }
                );
                break;
            }
            observer.unobserve(entry.target);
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
