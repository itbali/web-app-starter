import { z } from 'zod';

export const paymentProviderSchema = z.enum(['stripe', 'yookassa']);

export const paymentStatusSchema = z.enum([
  'pending',
  'processing',
  'succeeded',
  'failed',
  'canceled',
  'refunded',
]);

export const createPaymentSchema = z.object({
  provider: paymentProviderSchema,
  amount: z.number().positive('Amount must be positive'),
  currency: z.string().min(3).max(3).toUpperCase(),
  description: z.string().max(500).optional(),
  metadata: z.record(z.string(), z.string()).optional(),
  priceId: z.string().optional(),
  successUrl: z.string().url('Invalid success URL'),
  cancelUrl: z.string().url('Invalid cancel URL'),
});

export const createStripeCheckoutSchema = z.object({
  priceId: z.string().min(1, 'Price ID is required'),
  successUrl: z.string().url('Invalid success URL'),
  cancelUrl: z.string().url('Invalid cancel URL'),
  metadata: z.record(z.string(), z.string()).optional(),
});

export const createYooKassaPaymentSchema = z.object({
  amount: z.number().positive('Amount must be positive'),
  currency: z.string().min(3).max(3).default('RUB'),
  description: z.string().max(500).optional(),
  returnUrl: z.string().url('Invalid return URL'),
  metadata: z.record(z.string(), z.string()).optional(),
});

export const refundSchema = z.object({
  paymentId: z.string().min(1, 'Payment ID is required'),
  amount: z.number().positive('Amount must be positive'),
  currency: z.string().min(3).max(3).toUpperCase(),
});

export type CreatePaymentInput = z.infer<typeof createPaymentSchema>;
export type CreateStripeCheckoutInput = z.infer<typeof createStripeCheckoutSchema>;
export type CreateYooKassaPaymentInput = z.infer<typeof createYooKassaPaymentSchema>;
export type RefundInput = z.infer<typeof refundSchema>;
