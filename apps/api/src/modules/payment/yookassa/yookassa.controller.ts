import {
  Controller,
  Post,
  Get,
  Body,
  Param,
  Headers,
  Req,
  HttpCode,
  HttpStatus,
  Logger,
  BadRequestException,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import type { Request } from 'express';
import { YooKassaService } from './yookassa.service';
import { SkipRateLimit } from '../../../common/decorators/skip-throttle.decorator';
import type {
  YooKassaCurrency,
  YooKassaWebhookEvent,
} from './yookassa.types';

interface CreatePaymentBody {
  amount: number;
  currency?: string;
  description?: string;
  returnUrl: string;
  metadata?: Record<string, string>;
}

interface RefundBody {
  paymentId: string;
  amount: number;
  currency?: string;
}

@ApiTags('Payments / YooKassa')
@Controller('payments/yookassa')
export class YooKassaController {
  private readonly logger = new Logger(YooKassaController.name);

  constructor(private readonly yooKassaService: YooKassaService) {}

  @Post('create')
  @HttpCode(HttpStatus.OK)
  async createPayment(@Body() body: CreatePaymentBody) {
    if (!body.amount || !body.returnUrl) {
      throw new BadRequestException('amount and returnUrl are required');
    }

    const currency = (body.currency ?? 'RUB') as YooKassaCurrency;

    const payment = await this.yooKassaService.createPayment({
      amount: {
        value: body.amount.toFixed(2),
        currency,
      },
      description: body.description,
      confirmation: {
        type: 'redirect',
        return_url: body.returnUrl,
      },
      metadata: body.metadata,
    });

    return {
      paymentId: payment.id,
      confirmationUrl: payment.confirmation?.confirmation_url ?? null,
      status: payment.status,
    };
  }

  @Post('webhook')
  @SkipRateLimit()
  @HttpCode(HttpStatus.OK)
  async handleWebhook(
    @Req() req: Request,
    @Headers('x-webhook-signature') signature: string | undefined,
  ) {
    const rawBody =
      typeof req.body === 'string' ? req.body : JSON.stringify(req.body);

    if (signature) {
      const isValid = this.yooKassaService.verifyWebhookSignature(
        rawBody,
        signature,
      );
      if (!isValid) {
        throw new BadRequestException('Invalid webhook signature');
      }
    }

    const event: YooKassaWebhookEvent = typeof req.body === 'string'
      ? (JSON.parse(req.body) as YooKassaWebhookEvent)
      : (req.body as YooKassaWebhookEvent);

    this.logger.log(`Received YooKassa webhook: ${event.event}`);

    switch (event.event) {
      case 'payment.succeeded':
        this.logger.log(`Payment succeeded: ${event.object.id}`);
        break;
      case 'payment.waiting_for_capture':
        this.logger.log(`Payment waiting for capture: ${event.object.id}`);
        break;
      case 'payment.canceled':
        this.logger.log(`Payment canceled: ${event.object.id}`);
        break;
      case 'refund.succeeded':
        this.logger.log(`Refund succeeded: ${event.object.id}`);
        break;
      default:
        this.logger.log(`Unhandled event: ${event.event}`);
    }

    return { received: true };
  }

  @Get('payment/:id')
  async getPayment(@Param('id') id: string) {
    const payment = await this.yooKassaService.getPayment(id);
    return payment;
  }

  @Post('refund')
  @HttpCode(HttpStatus.OK)
  async createRefund(@Body() body: RefundBody) {
    if (!body.paymentId || !body.amount) {
      throw new BadRequestException('paymentId and amount are required');
    }

    const currency = (body.currency ?? 'RUB') as YooKassaCurrency;

    const refund = await this.yooKassaService.createRefund(body.paymentId, {
      value: body.amount.toFixed(2),
      currency,
    });

    return refund;
  }
}
