import { Module } from '@nestjs/common';
import { StripeModule } from './stripe/stripe.module';
import { YooKassaModule } from './yookassa/yookassa.module';

@Module({
  imports: [StripeModule, YooKassaModule],
  exports: [StripeModule, YooKassaModule],
})
export class PaymentModule {}
