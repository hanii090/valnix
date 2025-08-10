'use client';

import { useState } from 'react';
import { Plus, Minus } from 'lucide-react';
import { useEffect } from 'react';
import { useGSAPAnimation, useScrollAnimation } from '@/lib/gsap/animations';

const faqs = [
  {
    question: "How does Valnix AI work?",
    answer: "Valnix uses advanced AI models to analyze your business idea and generate comprehensive business plans. Simply describe your idea, and our AI will create market analysis, financial projections, competitive analysis, and strategic recommendations tailored to your specific business."
  },
  {
    question: "What's included in the free plan?",
    answer: "The free plan includes 5 AI generations per day, access to all business planning tools, PDF export capability, and community support. No credit card required to get started."
  },
  {
    question: "Can I upgrade or downgrade my plan anytime?",
    answer: "Yes, you can upgrade or downgrade your subscription at any time. Changes take effect immediately, and you'll be charged or credited on a pro-rated basis."
  },
  {
    question: "How accurate are the AI-generated business plans?",
    answer: "Our AI is trained on thousands of successful business plans and market data. While the plans provide excellent starting points and insights, we recommend reviewing and customizing them based on your specific knowledge and market conditions."
  },
  {
    question: "Can I export my business plans?",
    answer: "Yes, all plans include PDF export functionality. You can download professionally formatted business plans with your branding and share them with investors, partners, or team members."
  },
  {
    question: "Do you offer refunds?",
    answer: "We offer a 7-day money-back guarantee for all paid plans. If you're not satisfied with Valnix, contact our support team for a full refund within 7 days of your subscription."
  },
  {
    question: "Is my business data secure?",
    answer: "Absolutely. We use enterprise-grade security measures to protect your data. All information is encrypted in transit and at rest, and we never share your business plans or ideas with third parties."
  },
  {
    question: "Can I collaborate with my team?",
    answer: "Team collaboration features are available on our Pro and Business plans. You can invite team members, share plans, and work together on business strategies."
  }
];

export function FAQSection() {
  const [openItems, setOpenItems] = useState<number[]>([]);
  const { staggerAnimation } = useGSAPAnimation();
  const headerRef = useScrollAnimation('fadeIn');

  const toggleItem = (index: number) => {
    setOpenItems(prev => 
      prev.includes(index) 
        ? prev.filter(i => i !== index)
        : [...prev, index]
    );
  };

  useEffect(() => {
    staggerAnimation('.faq-item', 0.9, 0.1, 'slideUp');
  }, [staggerAnimation]);

  return (
    <section id="faq" className="py-24 bg-background">
      <div className="container mx-auto px-4 lg:px-8">
        <div ref={headerRef} className="text-center mb-16">
          <h2 className="font-display heading-tight text-4xl font-bold text-foreground mb-4">
            Frequently Asked Questions
          </h2>
          <div className="h-[2px] w-24 mx-auto bg-gradient-to-r from-brand to-brand-light rounded-full mb-4" />
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Everything you need to know about Valnix and our AI-powered business planning platform.
          </p>
        </div>

        <div className="max-w-3xl mx-auto">
          <div className="space-y-4">
      {faqs.map((faq, index) => (
              <div
                key={index}
        className="faq-item bg-card border border-border rounded-xl overflow-hidden"
              >
                <button
                  onClick={() => toggleItem(index)}
                  className="w-full px-6 py-5 text-left flex items-center justify-between hover:bg-accent transition-colors"
                >
                  <h3 className="text-lg font-semibold text-foreground pr-4">
                    {faq.question}
                  </h3>
                  {openItems.includes(index) ? (
          <Minus className="w-5 h-5 text-brand flex-shrink-0" />
                  ) : (
          <Plus className="w-5 h-5 text-brand flex-shrink-0" />
                  )}
                </button>
                
                {openItems.includes(index) && (
                  <div className="px-6 pb-5">
                    <p className="text-muted-foreground leading-relaxed">
                      {faq.answer}
                    </p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="text-center mt-12">
          <p className="text-muted-foreground mb-4">
            Still have questions? We&apos;re here to help.
          </p>
          <a
            href="mailto:support@valnix.com"
            className="inline-flex items-center text-brand hover:text-brand/80 font-medium"
          >
            Contact Support →
          </a>
        </div>
      </div>
    </section>
  );
}
