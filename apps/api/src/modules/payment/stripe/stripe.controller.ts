import {
  Controller,
  Post,
  Get,
  Delete,
  Body,
  Param,
  Req,
  Headers,
  HttpCode,
  HttpStatus,
  Logger,
  BadRequestException,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import type { Request } from 'express';
import { StripeService } from './stripe.service';
import { SkipRateLimit } from '../../../common/decorators/skip-throttle.decorator';
import type Stripe from 'stripe';

interface CreateCheckoutBody {
  priceId: string;
  successUrl: string;
  cancelUrl: string;
  customerId?: string;
  metadata?: Record<string, string>;
}

@ApiTags('Payments / Stripe')
@Controller('payments/stripe')
export class StripeController {
  private readonly logger = new Logger(StripeController.name);

  constructor(private readonly stripeService: StripeService) {}

  @Post('checkout')
  @HttpCode(HttpStatus.OK)
  async createCheckout(@Body() body: CreateCheckoutBody) {
    if (!body.priceId || !body.successUrl || !body.cancelUrl) {
      throw new BadRequestException(
        'priceId, successUrl, and cancelUrl are required',
      );
    }

    const session = await this.stripeService.createCheckoutSession({
      priceId: body.priceId,
      successUrl: body.successUrl,
      cancelUrl: body.cancelUrl,
      customerId: body.customerId,
      metadata: body.metadata,
    });

    return { url: session.url, sessionId: session.id };
  }

  @Post('webhook')
  @SkipRateLimit()
  @HttpCode(HttpStatus.OK)
  async handleWebhook(
    @Req() req: Request,
    @Headers('stripe-signature') signature: string,
  ) {
    if (!signature) {
      throw new BadRequestException('Missing stripe-signature header');
    }

    const rawBody = req.body as Buffer;
    let event: Stripe.Event;

    try {
      event = this.stripeService.constructWebhookEvent(rawBody, signature);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      this.logger.error(`Webhook signature verification failed: ${message}`);
      throw new BadRequestException('Webhook signature verification failed');
    }

    this.logger.log(`Received Stripe webhook: ${event.type}`);

    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object as Stripe.Checkout.Session;
        this.logger.log(`Checkout completed: ${session.id}`);
        break;
      }
      case 'customer.subscription.updated': {
        const subscription = event.data.object as Stripe.Subscription;
        this.logger.log(`Subscription updated: ${subscription.id}`);
        break;
      }
      case 'customer.subscription.deleted': {
        const subscription = event.data.object as Stripe.Subscription;
        this.logger.log(`Subscription deleted: ${subscription.id}`);
        break;
      }
      case 'invoice.payment_succeeded': {
        const invoice = event.data.object as Stripe.Invoice;
        this.logger.log(`Invoice paid: ${invoice.id}`);
        break;
      }
      case 'invoice.payment_failed': {
        const invoice = event.data.object as Stripe.Invoice;
        this.logger.log(`Invoice payment failed: ${invoice.id}`);
        break;
      }
      default:
        this.logger.log(`Unhandled event type: ${event.type}`);
    }

    return { received: true };
  }

  @Get('subscription/:id')
  async getSubscription(@Param('id') id: string) {
    const subscription = await this.stripeService.getSubscription(id);
    return subscription;
  }

  @Delete('subscription/:id')
  async cancelSubscription(@Param('id') id: string) {
    const subscription = await this.stripeService.cancelSubscription(id);
    return subscription;
  }
}
