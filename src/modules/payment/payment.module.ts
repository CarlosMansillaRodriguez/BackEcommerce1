import { Module } from '@nestjs/common';
import { PaymentService } from './payment.service';
import { PaymentController } from './payment.controller';
import { ConfigService } from '@nestjs/config';
import { AuthModule } from '../auth/auth.module';
import { Product } from '../product/entities/product.entity';
import { ProductModule } from '../product/product.module';
import { OrderModule } from '../order/order.module';

@Module({
  controllers: [PaymentController],
  providers: [PaymentService],
  imports: [
    AuthModule,
    ProductModule,
    OrderModule,
  ],
})
export class PaymentModule {
  constructor(
    configService:ConfigService
  ) {
    console.log(configService.get('STRIPE_API_KEY_SECRET'));
  }
}
