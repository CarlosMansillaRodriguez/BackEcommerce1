import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Headers,type RawBodyRequest, Req } from '@nestjs/common';
import { PaymentService } from './payment.service';
import { CreatePaymentDto } from './dto/create-payment.dto';
import { UpdatePaymentDto } from './dto/update-payment.dto';
import { Auth } from '../auth/decorator/auth.decorator';
import { GetUser } from '../auth/decorator/get-user.decorator';
import { Usuario } from '../usuario/entities/usuario.entity';
import { OrderService } from '../order/order.service';

@Controller('payment')
export class PaymentController {
  constructor(
    private readonly paymentService: PaymentService,
    private readonly orderService: OrderService
  ) {}

  @Post('checkout-session')
  @Auth()
  createCheckoutSession(@Body() createPaymentDto: CreatePaymentDto,@GetUser() user:Usuario) {
    return this.paymentService.createCheckoutSession(user, createPaymentDto);
  }

  @Post('payment-intent')
  @Auth()
  createPaymentIntent(@Body() createPaymentDto: CreatePaymentDto,@GetUser() user:Usuario) {
    return this.paymentService.createPaymentIntent(user, createPaymentDto); 
  }


  @Post('webhook')
  async handleStripeWebhook(
    @Headers('stripe-signature') signature: string,
    @Req() request: RawBodyRequest<Request>,
  ) {
    const event = this.paymentService.constructWebhookEvent(request.rawBody,signature);
    if(event.type === 'checkout.session.completed' || event.type==='payment_intent.succeeded') {
      const session = event.data.object;
      const metadata = session.metadata;
      // Implementar si ya existe la Orden
      
      const order = await this.orderService.create(
        parseInt(metadata.userId),
        JSON.parse(metadata.items),
        session.id,
        parseFloat(metadata.totalAmount)
      );
    }
    return { received: true };
  }
}
