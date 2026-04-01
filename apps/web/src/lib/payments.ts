import api from './api';

interface StripeCheckoutResponse {
  url: string | null;
  sessionId: string;
}

interface YooKassaPaymentResponse {
  paymentId: string;
  confirmationUrl: string | null;
  status: string;
}

interface CreateYooKassaPaymentParams {
  amount: number;
  currency?: string;
  description?: string;
  returnUrl: string;
  metadata?: Record<string, string>;
}

export async function createStripeCheckout(
  priceId: string,
  successUrl: string,
  cancelUrl: string,
): Promise<string> {
  const response = await api.post<StripeCheckoutResponse>(
    '/payments/stripe/checkout',
    {
      priceId,
      successUrl,
      cancelUrl,
    },
  );

  const url = response.data.url;
  if (!url) {
    throw new Error('Stripe checkout session URL not available');
  }

  return url;
}

export async function createYooKassaPayment(
  params: CreateYooKassaPaymentParams,
): Promise<string> {
  const response = await api.post<YooKassaPaymentResponse>(
    '/payments/yookassa/create',
    {
      amount: params.amount,
      currency: params.currency ?? 'RUB',
      description: params.description,
      returnUrl: params.returnUrl,
      metadata: params.metadata,
    },
  );

  const url = response.data.confirmationUrl;
  if (!url) {
    throw new Error('YooKassa confirmation URL not available');
  }

  return url;
}

export function getPaymentProvider(locale: string): 'stripe' | 'yookassa' {
  if (locale === 'ru') {
    return 'yookassa';
  }
  return 'stripe';
}
