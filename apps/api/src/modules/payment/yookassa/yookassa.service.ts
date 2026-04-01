import { Injectable, Logger } from '@nestjs/common';
import axios, { type AxiosInstance, type AxiosResponse } from 'axios';
import { getEnv } from '../../../config/env.config';
import type {
  CreateYooKassaPaymentParams,
  YooKassaAmount,
  YooKassaPayment,
  YooKassaRefund,
  YooKassaCreateRefundRequest,
} from './yookassa.types';
import { createHmac } from 'crypto';

const YOOKASSA_API_URL = 'https://api.yookassa.ru/v3';

@Injectable()
export class YooKassaService {
  private readonly logger = new Logger(YooKassaService.name);
  private readonly client: AxiosInstance | null;
  private readonly webhookSecret: string | undefined;

  constructor() {
    const env = getEnv();
    const shopId = env.YOOKASSA_SHOP_ID;
    const secretKey = env.YOOKASSA_SECRET_KEY;
    this.webhookSecret = env.YOOKASSA_WEBHOOK_SECRET;

    if (shopId && secretKey) {
      this.client = axios.create({
        baseURL: YOOKASSA_API_URL,
        headers: {
          'Content-Type': 'application/json',
        },
        auth: {
          username: shopId,
          password: secretKey,
        },
        timeout: 15000,
      });
      this.logger.log('YooKassa client initialized');
    } else {
      this.client = null;
      this.logger.warn(
        'YOOKASSA_SHOP_ID or YOOKASSA_SECRET_KEY not set — YooKassa payments disabled',
      );
    }
  }

  private getClient(): AxiosInstance {
    if (!this.client) {
      throw new Error(
        'YooKassa is not configured. Set YOOKASSA_SHOP_ID and YOOKASSA_SECRET_KEY.',
      );
    }
    return this.client;
  }

  private generateIdempotenceKey(): string {
    return `${Date.now()}-${Math.random().toString(36).substring(2, 15)}`;
  }

  async createPayment(
    params: CreateYooKassaPaymentParams,
  ): Promise<YooKassaPayment> {
    const client = this.getClient();
    const idempotenceKey = this.generateIdempotenceKey();

    const response: AxiosResponse<YooKassaPayment> = await client.post(
      '/payments',
      {
        amount: params.amount,
        description: params.description,
        confirmation: params.confirmation,
        capture: params.capture ?? true,
        receipt: params.receipt,
        metadata: params.metadata,
      },
      {
        headers: {
          'Idempotence-Key': idempotenceKey,
        },
      },
    );

    this.logger.log(`Payment created: ${response.data.id}`);
    return response.data;
  }

  async getPayment(paymentId: string): Promise<YooKassaPayment> {
    const client = this.getClient();
    const response: AxiosResponse<YooKassaPayment> = await client.get(
      `/payments/${paymentId}`,
    );
    return response.data;
  }

  async capturePayment(
    paymentId: string,
    amount: YooKassaAmount,
  ): Promise<YooKassaPayment> {
    const client = this.getClient();
    const idempotenceKey = this.generateIdempotenceKey();

    const response: AxiosResponse<YooKassaPayment> = await client.post(
      `/payments/${paymentId}/capture`,
      { amount },
      {
        headers: {
          'Idempotence-Key': idempotenceKey,
        },
      },
    );

    this.logger.log(`Payment captured: ${response.data.id}`);
    return response.data;
  }

  async cancelPayment(paymentId: string): Promise<YooKassaPayment> {
    const client = this.getClient();
    const idempotenceKey = this.generateIdempotenceKey();

    const response: AxiosResponse<YooKassaPayment> = await client.post(
      `/payments/${paymentId}/cancel`,
      {},
      {
        headers: {
          'Idempotence-Key': idempotenceKey,
        },
      },
    );

    this.logger.log(`Payment canceled: ${response.data.id}`);
    return response.data;
  }

  async createRefund(
    paymentId: string,
    amount: YooKassaAmount,
  ): Promise<YooKassaRefund> {
    const client = this.getClient();
    const idempotenceKey = this.generateIdempotenceKey();

    const body: YooKassaCreateRefundRequest = {
      payment_id: paymentId,
      amount,
    };

    const response: AxiosResponse<YooKassaRefund> = await client.post(
      '/refunds',
      body,
      {
        headers: {
          'Idempotence-Key': idempotenceKey,
        },
      },
    );

    this.logger.log(`Refund created: ${response.data.id}`);
    return response.data;
  }

  verifyWebhookSignature(body: string, signature: string): boolean {
    if (!this.webhookSecret) {
      this.logger.warn('YOOKASSA_WEBHOOK_SECRET not set — cannot verify signature');
      return false;
    }

    const hmac = createHmac('sha256', this.webhookSecret);
    hmac.update(body);
    const computedSignature = hmac.digest('hex');

    return computedSignature === signature;
  }
}
