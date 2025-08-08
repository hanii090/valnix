import Stripe from 'stripe';

export interface BillingPlan {
  id: string;
  name: string;
  description: string;
  price: number;
  interval: 'month' | 'year';
  features: string[];
  limits: {
    aiCredits: number;
    projects: number;
    teamMembers: number;
  };
}

export interface SubscriptionStatus {
  active: boolean;
  planId: string;
  currentPeriodEnd: number;
  cancelAtPeriodEnd: boolean;
  aiCreditsUsed: number;
  aiCreditsTotal: number;
}

export class BillingService {
  private static instance: BillingService;
  private stripe: Stripe;

  private constructor() {
  this.stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);
  }

  static getInstance(): BillingService {
    if (!BillingService.instance) {
      BillingService.instance = new BillingService();
    }
    return BillingService.instance;
  }

  async createCheckoutSession(planId: string, userId: string): Promise<string> {
    try {
      const session = await this.stripe.checkout.sessions.create({
        customer_email: userId, // In production, get this from auth
        payment_method_types: ['card'],
        line_items: [
          {
            price: planId,
            quantity: 1,
          },
        ],
        mode: 'subscription',
        success_url: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard?checkout=success`,
        cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/pricing?checkout=cancelled`,
        metadata: {
          userId,
        },
      });

      return session.url || '';
    } catch (error) {
      console.error('Failed to create checkout session:', error);
      throw new Error('Failed to create checkout session');
    }
  }

  async getSubscriptionStatus(userId: string): Promise<SubscriptionStatus> {
    try {
      // In production, fetch this from your database/Stripe
      const subscription = await this.stripe.subscriptions.list({
        customer: userId,
        status: 'active',
        limit: 1,
      });

      if (subscription.data.length === 0) {
        return {
          active: false,
          planId: '',
          currentPeriodEnd: 0,
          cancelAtPeriodEnd: false,
          aiCreditsUsed: 0,
          aiCreditsTotal: 0,
        };
      }

      const sub = subscription.data[0];
      // Some Stripe API versions may not expose current_period_end in typings; use fallbacks
      const currentPeriodEnd:
        | number
        = (sub as unknown as { current_period_end?: number }).current_period_end
        ?? (sub as unknown as { trial_end?: number }).trial_end
        ?? sub.created;
      return {
        active: true,
        planId: sub.items.data[0].price.id,
        currentPeriodEnd,
        cancelAtPeriodEnd: sub.cancel_at_period_end,
        aiCreditsUsed: 0, // Fetch from your usage tracking
        aiCreditsTotal: 1000, // Get from plan limits
      };
    } catch (error) {
      console.error('Failed to get subscription status:', error);
      throw new Error('Failed to get subscription status');
    }
  }

  async cancelSubscription(userId: string): Promise<boolean> {
    try {
      const subscriptions = await this.stripe.subscriptions.list({
        customer: userId,
        status: 'active',
        limit: 1,
      });

      if (subscriptions.data.length === 0) {
        throw new Error('No active subscription found');
      }

      const subscription = await this.stripe.subscriptions.update(
        subscriptions.data[0].id,
        {
          cancel_at_period_end: true,
        }
      );

      return subscription.cancel_at_period_end;
    } catch (error) {
      console.error('Failed to cancel subscription:', error);
      throw new Error('Failed to cancel subscription');
    }
  }

  async resumeSubscription(userId: string): Promise<boolean> {
    try {
      const subscriptions = await this.stripe.subscriptions.list({
        customer: userId,
        status: 'active',
        limit: 1,
      });

      if (subscriptions.data.length === 0) {
        throw new Error('No active subscription found');
      }

      const subscription = await this.stripe.subscriptions.update(
        subscriptions.data[0].id,
        {
          cancel_at_period_end: false,
        }
      );

      return !subscription.cancel_at_period_end;
    } catch (error) {
      console.error('Failed to resume subscription:', error);
      throw new Error('Failed to resume subscription');
    }
  }

  async updatePaymentMethod(userId: string, paymentMethodId: string): Promise<boolean> {
    try {
      const customer = await this.stripe.customers.list({
        email: userId,
        limit: 1,
      });

      if (customer.data.length === 0) {
        throw new Error('Customer not found');
      }

      await this.stripe.customers.update(customer.data[0].id, {
        invoice_settings: {
          default_payment_method: paymentMethodId,
        },
      });

      return true;
    } catch (error) {
      console.error('Failed to update payment method:', error);
      throw new Error('Failed to update payment method');
    }
  }
}
