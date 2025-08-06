/**
 * Stripe Product & Price Setup Guide for Valnix
 * 
 * Create these products in your Stripe Dashboard → Products
 * Then copy the price IDs to your .env.local file
 */

export const STRIPE_PRODUCTS = {
  starter: {
    name: 'Starter Plan',
    description: '25 AI analyses per day with full tool access',
    monthly: {
      amount: 1000, // $10.00 in cents
      currency: 'usd',
      interval: 'month'
    },
    yearly: {
      amount: 9600, // $96.00 in cents (20% discount)
      currency: 'usd', 
      interval: 'year'
    }
  },
  
  pro: {
    name: 'Pro Plan',
    description: '100 AI analyses per day with priority processing',
    monthly: {
      amount: 2900, // $29.00 in cents
      currency: 'usd',
      interval: 'month'
    },
    yearly: {
      amount: 27840, // $278.40 in cents (20% discount)
      currency: 'usd',
      interval: 'year'
    }
  },
  
  business: {
    name: 'Business Plan', 
    description: 'Unlimited AI analyses with dedicated support',
    monthly: {
      amount: 7900, // $79.00 in cents
      currency: 'usd',
      interval: 'month'
    },
    yearly: {
      amount: 75840, // $758.40 in cents (20% discount)
      currency: 'usd',
      interval: 'year'
    }
  }
}

/**
 * After creating products in Stripe Dashboard:
 * 
 * 1. Go to Products → [Product Name] → Pricing
 * 2. Copy the Price ID (starts with price_...)
 * 3. Add to .env.local:
 * 
 * STRIPE_STARTER_MONTHLY_PRICE_ID=price_...
 * STRIPE_STARTER_YEARLY_PRICE_ID=price_...
 * STRIPE_PRO_MONTHLY_PRICE_ID=price_...
 * STRIPE_PRO_YEARLY_PRICE_ID=price_...
 * STRIPE_BUSINESS_MONTHLY_PRICE_ID=price_...
 * STRIPE_BUSINESS_YEARLY_PRICE_ID=price_...
 */
