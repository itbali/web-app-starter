export type PaymentProvider = 'stripe' | 'yookassa';

export type PaymentStatus =
  | 'pending'
  | 'processing'
  | 'succeeded'
  | 'failed'
  | 'canceled'
  | 'refunded';

export interface UnifiedPayment {
  id: string;
  userId: string;
  provider: PaymentProvider;
  externalId: string;
  amount: number;
  currency: string;
  status: PaymentStatus;
  description: string | null;
  metadata: Record<string, string> | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface UnifiedSubscription {
  id: string;
  userId: string;
  provider: PaymentProvider;
  externalId: string;
  priceId: string | null;
  status: string;
  currentPeriodStart: Date | null;
  currentPeriodEnd: Date | null;
  cancelAtPeriodEnd: boolean;
  createdAt: Date;
  updatedAt: Date;
}
