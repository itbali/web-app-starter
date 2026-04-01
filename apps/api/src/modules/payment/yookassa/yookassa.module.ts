import { Module } from '@nestjs/common';
import { YooKassaService } from './yookassa.service';
import { YooKassaController } from './yookassa.controller';

@Module({
  controllers: [YooKassaController],
  providers: [YooKassaService],
  exports: [YooKassaService],
})
export class YooKassaModule {}
