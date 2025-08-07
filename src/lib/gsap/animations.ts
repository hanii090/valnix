import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';

export const useGSAPAnimation = () => {
  const elementRef = useRef<HTMLDivElement>(null);

  // Enhanced fade in animation with better easing
  const fadeIn = (element?: HTMLElement | HTMLDivElement, duration = 1.2, delay = 0) => {
    const target = element || elementRef.current;
    if (target) {
      // Skip animation for form elements to avoid input interference
      const hasFormElements = target.querySelector('input, textarea, select, [contenteditable="true"]');
      if (hasFormElements) {
        gsap.set(target, { opacity: 1, y: 0, scale: 1 });
        return;
      }
      
      gsap.fromTo(
        target,
        { 
          opacity: 0, 
          y: 20,
          scale: 0.98 
        },
        { 
          opacity: 1, 
          y: 0,
          scale: 1,
          duration, 
          delay, 
          ease: 'power2.out' 
        }
      );
    }
  };

  // Enhanced scale in animation
  const scaleIn = (element?: HTMLElement | HTMLDivElement, duration = 1.2, delay = 0) => {
    const target = element || elementRef.current;
    if (target) {
      // Skip animation for form elements to avoid input interference
      const hasFormElements = target.querySelector('input, textarea, select');
      if (hasFormElements) {
        gsap.set(target, { opacity: 1, scale: 1, rotation: 0 });
        return;
      }
      
      gsap.fromTo(
        target,
        { 
          opacity: 0, 
          scale: 0.9,
          rotation: -2 
        },
        { 
          opacity: 1, 
          scale: 1,
          rotation: 0,
          duration, 
          delay, 
          ease: 'power2.out' 
        }
      );
    }
  };

  // Enhanced slide animations
  const slideInLeft = (element?: HTMLElement | HTMLDivElement, duration = 1.2, delay = 0) => {
    const target = element || elementRef.current;
    if (target) {
      // Skip animation for form elements to avoid input interference
      const hasFormElements = target.querySelector('input, textarea, select');
      if (hasFormElements) {
        gsap.set(target, { opacity: 1, x: 0, scale: 1 });
        return;
      }
      
      gsap.fromTo(
        target,
        { 
          opacity: 0, 
          x: -30,
          scale: 0.98 
        },
        { 
          opacity: 1, 
          x: 0,
          scale: 1,
          duration, 
          delay, 
          ease: 'power2.out' 
        }
      );
    }
  };

  const slideInRight = (element?: HTMLElement | HTMLDivElement, duration = 1.2, delay = 0) => {
    const target = element || elementRef.current;
    if (target) {
      // Skip animation for form elements to avoid input interference
      const hasFormElements = target.querySelector('input, textarea, select');
      if (hasFormElements) {
        gsap.set(target, { opacity: 1, x: 0, scale: 1 });
        return;
      }
      
      gsap.fromTo(
        target,
        { 
          opacity: 0, 
          x: 30,
          scale: 0.98 
        },
        { 
          opacity: 1, 
          x: 0,
          scale: 1,
          duration, 
          delay, 
          ease: 'power2.out' 
        }
      );
    }
  };

  // Enhanced stagger animation
  const staggerAnimation = (
    selector: string,
    duration = 1.2,
    stagger = 0.3,
    animationType: 'fadeIn' | 'scaleIn' | 'slideUp' | 'slideInLeft' | 'slideInRight' = 'fadeIn'
  ) => {
    const elements = gsap.utils.toArray(selector);
    
    // Filter out form elements to avoid input interference
    const filteredElements = elements.filter((el: unknown) => {
      if (el instanceof Element) {
        return !el.querySelector('input, textarea, select, [contenteditable="true"]') && 
               !el.matches('input, textarea, select, [contenteditable="true"]');
      }
      return true;
    });
    
    switch (animationType) {
      case 'fadeIn':
        gsap.fromTo(
          filteredElements,
          { 
            opacity: 0, 
            y: 20,
            scale: 0.98 
          },
          { 
            opacity: 1, 
            y: 0,
            scale: 1,
            duration, 
            stagger, 
            ease: 'power2.out' 
          }
        );
        break;
      case 'scaleIn':
        gsap.fromTo(
          filteredElements,
          { 
            opacity: 0, 
            scale: 0.9,
            rotation: -2 
          },
          { 
            opacity: 1, 
            scale: 1,
            rotation: 0,
            duration, 
            stagger, 
            ease: 'power2.out' 
          }
        );
        break;
      case 'slideUp':
        gsap.fromTo(
          filteredElements,
          { 
            opacity: 0, 
            y: 30,
            scale: 0.98 
          },
          { 
            opacity: 1, 
            y: 0,
            scale: 1,
            duration, 
            stagger, 
            ease: 'power2.out' 
          }
        );
        break;
      case 'slideInLeft':
        gsap.fromTo(
          filteredElements,
          { 
            opacity: 0, 
            x: -30,
            scale: 0.98 
          },
          { 
            opacity: 1, 
            x: 0,
            scale: 1,
            duration, 
            stagger, 
            ease: 'power2.out' 
          }
        );
        break;
      case 'slideInRight':
        gsap.fromTo(
          filteredElements,
          { 
            opacity: 0, 
            x: 30,
            scale: 0.98 
          },
          { 
            opacity: 1, 
            x: 0,
            scale: 1,
            duration, 
            stagger, 
            ease: 'power2.out' 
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
          y: 30,
          scale: 0.98 
        },
        { 
          opacity: 1, 
          y: 0,
          scale: 1,
          duration: 1.5, 
          ease: 'power2.out' 
        }
      )
        .fromTo(
          '.hero-description',
          { 
            opacity: 0, 
            y: 20,
            scale: 0.99 
          },
          { 
            opacity: 1, 
            y: 0,
            scale: 1,
            duration: 1.2, 
            ease: 'power2.out' 
          },
          '-=0.8'
        )
        .fromTo(
          '.hero-buttons',
          { 
            opacity: 0, 
            y: 15,
            scale: 0.98 
          },
          { 
            opacity: 1, 
            y: 0,
            scale: 1,
            duration: 1, 
            ease: 'power2.out' 
          },
          '-=0.6'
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
          y: -15,
          scale: 0.99 
        },
        { 
          opacity: 1, 
          y: 0,
          scale: 1,
          duration: 1, 
          ease: 'power2.out' 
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
            // Skip animation for form elements
            const hasFormElements = entry.target.querySelector('input, textarea, select');
            if (hasFormElements) {
              gsap.set(entry.target, { opacity: 1, y: 0, scale: 1, rotation: 0 });
              return;
            }
            
            switch (animationType) {
              case 'fadeIn':
                gsap.fromTo(
                  entry.target,
                  { 
                    opacity: 0, 
                    y: 25,
                    scale: 0.98 
                  },
                  { 
                    opacity: 1, 
                    y: 0,
                    scale: 1,
                    duration: 1.2, 
                    ease: 'power2.out' 
                  }
                );
                break;
              case 'slideUp':
                gsap.fromTo(
                  entry.target,
                  { 
                    opacity: 0, 
                    y: 40,
                    scale: 0.97 
                  },
                  { 
                    opacity: 1, 
                    y: 0,
                    scale: 1,
                    duration: 1.2, 
                    ease: 'power2.out' 
                  }
                );
                break;
              case 'scaleIn':
                gsap.fromTo(
                  entry.target,
                  { 
                    opacity: 0, 
                    scale: 0.95,
                    rotation: -2 
                  },
                  { 
                    opacity: 1, 
                    scale: 1,
                    rotation: 0,
                    duration: 1.2, 
                    ease: 'power2.out' 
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
