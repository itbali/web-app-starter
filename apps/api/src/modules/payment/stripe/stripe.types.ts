import type Stripe from 'stripe';

export interface CreateCheckoutParams {
  priceId: string;
  customerId?: string;
  successUrl: string;
  cancelUrl: string;
  metadata?: Record<string, string>;
}

export interface StripeCheckoutSession {
  id: string;
  url: string | null;
  paymentStatus: string;
  status: string | null;
}

export interface StripeCustomer {
  id: string;
  email: string | null;
  name: string | null;
}

export interface StripeSubscription {
  id: string;
  customerId: string;
  status: Stripe.Subscription.Status;
  priceId: string | null;
  currentPeriodStart: Date;
  currentPeriodEnd: Date;
  cancelAtPeriodEnd: boolean;
}

export function mapCheckoutSession(
  session: Stripe.Checkout.Session,
): StripeCheckoutSession {
  return {
    id: session.id,
    url: session.url,
    paymentStatus: session.payment_status,
    status: session.status,
  };
}

export function mapCustomer(customer: Stripe.Customer): StripeCustomer {
  return {
    id: customer.id,
    email: customer.email,
    name: customer.name ?? null,
  };
}

export function mapSubscription(
  subscription: Stripe.Subscription,
): StripeSubscription {
  const priceId =
    subscription.items.data.length > 0
      ? subscription.items.data[0].price.id
      : null;

  return {
    id: subscription.id,
    customerId:
      typeof subscription.customer === 'string'
        ? subscription.customer
        : subscription.customer.id,
    status: subscription.status,
    priceId,
    currentPeriodStart: new Date(subscription.current_period_start * 1000),
    currentPeriodEnd: new Date(subscription.current_period_end * 1000),
    cancelAtPeriodEnd: subscription.cancel_at_period_end,
  };
}
