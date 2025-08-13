import Stripe from 'stripe'

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  // Omit explicit apiVersion to use the SDK's default compatible version
  typescript: true,
})
