export type YooKassaPaymentStatus =
  | 'pending'
  | 'waiting_for_capture'
  | 'succeeded'
  | 'canceled';

export type YooKassaCurrency = 'RUB' | 'USD' | 'EUR';

export interface YooKassaAmount {
  value: string;
  currency: YooKassaCurrency;
}

export interface YooKassaConfirmation {
  type: 'redirect' | 'embedded';
  confirmation_url?: string;
  confirmation_token?: string;
  return_url?: string;
}

export interface YooKassaConfirmationRequest {
  type: 'redirect' | 'embedded';
  return_url?: string;
}

export interface YooKassaReceiptItem {
  description: string;
  quantity: string;
  amount: YooKassaAmount;
  vat_code: number;
}

export interface YooKassaReceiptCustomer {
  email?: string;
  phone?: string;
}

export interface YooKassaReceipt {
  customer: YooKassaReceiptCustomer;
  items: YooKassaReceiptItem[];
}

export interface YooKassaPaymentMethod {
  type: string;
  id?: string;
  saved?: boolean;
}

export interface YooKassaCancellationDetails {
  party: string;
  reason: string;
}

export interface YooKassaPayment {
  id: string;
  status: YooKassaPaymentStatus;
  amount: YooKassaAmount;
  income_amount?: YooKassaAmount;
  description?: string;
  recipient?: {
    account_id: string;
    gateway_id: string;
  };
  payment_method?: YooKassaPaymentMethod;
  captured_at?: string;
  created_at: string;
  expires_at?: string;
  confirmation?: YooKassaConfirmation;
  test: boolean;
  refunded_amount?: YooKassaAmount;
  paid: boolean;
  refundable: boolean;
  metadata?: Record<string, string>;
  cancellation_details?: YooKassaCancellationDetails;
}

export interface YooKassaRefund {
  id: string;
  payment_id: string;
  status: 'succeeded' | 'canceled';
  amount: YooKassaAmount;
  created_at: string;
  description?: string;
}

export interface CreateYooKassaPaymentParams {
  amount: YooKassaAmount;
  description?: string;
  confirmation: YooKassaConfirmationRequest;
  capture?: boolean;
  receipt?: YooKassaReceipt;
  metadata?: Record<string, string>;
}

export interface YooKassaCreatePaymentRequest {
  amount: YooKassaAmount;
  description?: string;
  confirmation: YooKassaConfirmationRequest;
  capture?: boolean;
  receipt?: YooKassaReceipt;
  metadata?: Record<string, string>;
}

export interface YooKassaCreateRefundRequest {
  payment_id: string;
  amount: YooKassaAmount;
  description?: string;
}

export interface YooKassaWebhookEvent {
  type: string;
  event: string;
  object: YooKassaPayment;
}
