import { BadRequestException, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';

import { CreatePaymentDto } from './dto/create-payment.dto';
import { Usuario } from '../usuario/entities/usuario.entity';
import { Product } from '../product/entities/product.entity';

import Stripe from 'stripe';
import { In, Repository } from 'typeorm';

@Injectable()
export class PaymentService {
  private stripe: Stripe;
  constructor(
    @InjectRepository(Product)
    private readonly productRepository: Repository<Product>,
    private configService: ConfigService
  ) {
    this.stripe = new Stripe(this.configService.get('STRIPE_API_KEY_SECRET'), {
      apiVersion: '2025-09-30.clover',
    });
  }

  async createCheckoutSession( user: Usuario, createPaymentDto:CreatePaymentDto ) {
    const {items} = createPaymentDto;
    const products = items.map((item)=> item.productId );

    const productsDB= await this.productRepository.find({
      where:{id: In(products)}
    });
    
    if (productsDB.length !== products.length) {
      throw new BadRequestException(`Products not found`);
    }

    const {error,validatedItems,totalAmount } = this.validateItems(items, productsDB);
    if(error.length>0){
      throw new BadRequestException({
        message: 'Validation failed',
        errors: error
      });
    }
    try {
      const session = await this.stripe.checkout.sessions.create({
        payment_method_types: ['card'],
        line_items: validatedItems.map(item => ({
          price_data: {
            currency: 'usd',
            product_data: {
              name: item.name,
              //description: item.description || '',
            },
            unit_amount: Math.round(item.price * 100), // Centavos
          },
          quantity: item.quantity,
        })),
        mode: 'payment',
        success_url: `${this.configService.get('FROTEND_URL')}/misordenes`,
        cancel_url: `${this.configService.get('FROTEND_URL')}/cart`,
        metadata: {
          userId: user.id.toString(),
          items: JSON.stringify(validatedItems),
          totalAmount: totalAmount.toFixed(2),
        },
      });

      return {
        sessionId: session.id,
        url: session.url, // URL para redirigir al usuario
        totalAmount
      };
    } catch (error) {
      throw new BadRequestException(`Checkout session creation failed: ${error.message}`);
    }
  }


  async createPaymentIntent( user: Usuario, createPaymentDto:CreatePaymentDto ) {
    const { items } = createPaymentDto;
 
    const productIds = items.map(item => item.productId);
    const productsDB = await this.productRepository.find({
      where: { id: In(productIds) }
    });

    if (productsDB.length !== productIds.length) {
      throw new BadRequestException(`Products not found`);
    }

    const { error, validatedItems, totalAmount } = this.validateItems(items, productsDB);

    if (error.length > 0) {
      throw new BadRequestException({
        message: 'Validation failed',
        errors: error
      });
    }

    try {
      const paymentIntent = await this.stripe.paymentIntents.create({
        amount: Math.round(totalAmount * 100), // Centavos
        currency: 'usd',
        automatic_payment_methods: {
          enabled: true,
        },
        metadata: {
          userId: user.id.toString(),
          items: JSON.stringify(validatedItems),
          totalAmount: totalAmount.toFixed(2),
        },
      });

      return {
        clientSecret: paymentIntent.client_secret,
        paymentIntentId: paymentIntent.id,
        totalAmount: totalAmount,
      };
    } catch (error) {
      throw new BadRequestException(`Payment intent creation failed: ${error.message}`);
    }
  }




  constructWebhookEvent(payload: Buffer, signature: string) {
    try {
      const webhookSecret = this.configService.get('STRIPE_KEY_WEBHOOK');
      return this.stripe.webhooks.constructEvent(payload, signature, webhookSecret);
    } catch (error) {
      throw new BadRequestException(`Webhook verification failed: ${error.message}`);
    }
  }




  validateItems(items:any[], productsDB:Product[]){ 
    const error:string[] = [];
    let totalAmount = 0
    const validatedItems =items.map(item =>{
      const product = productsDB.find(p => p.id === item.productId);
      if (product.stock < item.quantity) {
        error.push(`Insufficient stock for product ${product.name}`);
      }
      const subtotal = product.price * item.quantity
      totalAmount += subtotal;
      return {
        productId: product.id,
        name: product.name,
        price: product.price,
        quantity: item.quantity,
        subtotal
      }
    })

    return {error, totalAmount, validatedItems};
  }
  
}
