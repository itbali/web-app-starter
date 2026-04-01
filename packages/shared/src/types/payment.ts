export type PaymentProvider = 'stripe' | 'yookassa';

export type PaymentStatus =
  | 'pending'
  | 'processing'
  | 'succeeded'
  | 'failed'
  | 'canceled'
  | 'refunded';

export interface CreatePaymentRequest {
  provider: PaymentProvider;
  amount: number;
  currency: string;
  description?: string;
  metadata?: Record<string, string>;
  /** Stripe-specific: price ID for checkout session */
  priceId?: string;
  /** URL to redirect after successful payment */
  successUrl: string;
  /** URL to redirect after canceled payment */
  cancelUrl: string;
}

export interface PaymentResponse {
  id: string;
  provider: PaymentProvider;
  externalId: string;
  amount: number;
  currency: string;
  status: PaymentStatus;
  description: string | null;
  metadata: Record<string, string> | null;
  /** URL to redirect user for payment (checkout URL) */
  redirectUrl: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface SubscriptionResponse {
  id: string;
  provider: PaymentProvider;
  externalId: string;
  priceId: string | null;
  status: string;
  currentPeriodStart: string | null;
  currentPeriodEnd: string | null;
  cancelAtPeriodEnd: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface PricingPlan {
  id: string;
  name: string;
  description: string;
  features: string[];
  monthlyPrice: number;
  yearlyPrice: number;
  currency: string;
  stripePriceIdMonthly: string | null;
  stripePriceIdYearly: string | null;
  isPopular?: boolean;
}
