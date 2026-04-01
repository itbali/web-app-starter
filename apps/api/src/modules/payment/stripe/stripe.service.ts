import { Injectable, Logger } from '@nestjs/common';
import Stripe from 'stripe';
import { getEnv } from '../../../config/env.config';
import type {
  CreateCheckoutParams,
  StripeCheckoutSession,
  StripeCustomer,
  StripeSubscription,
} from './stripe.types';
import { mapCheckoutSession, mapCustomer, mapSubscription } from './stripe.types';

@Injectable()
export class StripeService {
  private readonly logger = new Logger(StripeService.name);
  private readonly stripe: Stripe | null;
  private readonly webhookSecret: string | undefined;

  constructor() {
    const env = getEnv();
    const secretKey = env.STRIPE_SECRET_KEY;
    this.webhookSecret = env.STRIPE_WEBHOOK_SECRET;

    if (secretKey) {
      this.stripe = new Stripe(secretKey, {
        apiVersion: '2025-02-24.acacia',
        typescript: true,
      });
      this.logger.log('Stripe client initialized');
    } else {
      this.stripe = null;
      this.logger.warn('STRIPE_SECRET_KEY not set — Stripe payments disabled');
    }
  }

  private getClient(): Stripe {
    if (!this.stripe) {
      throw new Error('Stripe is not configured. Set STRIPE_SECRET_KEY.');
    }
    return this.stripe;
  }

  async createCheckoutSession(
    params: CreateCheckoutParams,
  ): Promise<StripeCheckoutSession> {
    const stripe = this.getClient();

    const sessionParams: Stripe.Checkout.SessionCreateParams = {
      mode: 'subscription',
      payment_method_types: ['card'],
      line_items: [
        {
          price: params.priceId,
          quantity: 1,
        },
      ],
      success_url: params.successUrl,
      cancel_url: params.cancelUrl,
      metadata: params.metadata,
    };

    if (params.customerId) {
      sessionParams.customer = params.customerId;
    }

    const session = await stripe.checkout.sessions.create(sessionParams);
    this.logger.log(`Checkout session created: ${session.id}`);
    return mapCheckoutSession(session);
  }

  async createCustomer(email: string, name: string): Promise<StripeCustomer> {
    const stripe = this.getClient();
    const customer = await stripe.customers.create({ email, name });
    this.logger.log(`Customer created: ${customer.id}`);
    return mapCustomer(customer);
  }

  async createSubscription(
    customerId: string,
    priceId: string,
  ): Promise<StripeSubscription> {
    const stripe = this.getClient();
    const subscription = await stripe.subscriptions.create({
      customer: customerId,
      items: [{ price: priceId }],
      payment_behavior: 'default_incomplete',
      expand: ['latest_invoice.payment_intent'],
    });
    this.logger.log(`Subscription created: ${subscription.id}`);
    return mapSubscription(subscription);
  }

  async cancelSubscription(
    subscriptionId: string,
  ): Promise<StripeSubscription> {
    const stripe = this.getClient();
    const subscription = await stripe.subscriptions.update(subscriptionId, {
      cancel_at_period_end: true,
    });
    this.logger.log(`Subscription marked for cancellation: ${subscription.id}`);
    return mapSubscription(subscription);
  }

  async getSubscription(
    subscriptionId: string,
  ): Promise<StripeSubscription> {
    const stripe = this.getClient();
    const subscription = await stripe.subscriptions.retrieve(subscriptionId);
    return mapSubscription(subscription);
  }

  constructWebhookEvent(payload: Buffer, signature: string): Stripe.Event {
    const stripe = this.getClient();

    if (!this.webhookSecret) {
      throw new Error(
        'Stripe webhook secret not configured. Set STRIPE_WEBHOOK_SECRET.',
      );
    }

    return stripe.webhooks.constructEvent(
      payload,
      signature,
      this.webhookSecret,
    );
  }
}
