import { Injectable, BadRequestException } from '@nestjs/common';
import Stripe from 'stripe';
import {
  PaymentProvider,
  CheckoutOptions,
} from '../interfaces/payment-provider.interface';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class StripeProvider implements PaymentProvider {
  private stripe: Stripe;

  constructor(private configService: ConfigService) {
    this.stripe = new Stripe(
      this.configService.get<string>('STRIPE_SECRET_KEY') || 'sk_test_mock',
      {
        apiVersion: '2023-10-16' as any,
      },
    );
  }

  async createCustomer(email: string, name?: string): Promise<string> {
    const customer = await this.stripe.customers.create({
      email,
      name,
    });
    return customer.id;
  }

  async createCheckoutSession(
    options: CheckoutOptions,
  ): Promise<{ url: string }> {
    const sessionOptions: Stripe.Checkout.SessionCreateParams = {
      payment_method_types: ['card'],
      customer_email: options.email,
      line_items: [
        {
          price: options.priceId,
          quantity: 1,
        },
      ],
      mode: 'subscription',
      success_url: options.successUrl,
      cancel_url: options.cancelUrl,
      metadata: options.metadata,
    };

    // Support for 7-day Free Trial (For PRO tier)
    if (options.trialDays && options.trialDays > 0) {
      sessionOptions.subscription_data = {
        trial_period_days: options.trialDays,
      };
    }

    const session = await this.stripe.checkout.sessions.create(sessionOptions);
    return { url: session.url as string };
  }

  async createPortalSession(
    customerId: string,
    returnUrl: string,
  ): Promise<{ url: string }> {
    const session = await this.stripe.billingPortal.sessions.create({
      customer: customerId,
      return_url: returnUrl,
    });
    return { url: session.url };
  }

  async verifyWebhook(
    payload: Buffer,
    signature: string,
    secret: string,
  ): Promise<Stripe.Event> {
    try {
      return this.stripe.webhooks.constructEvent(payload, signature, secret);
    } catch (err: any) {
      throw new BadRequestException(`Webhook Error: ${err.message}`);
    }
  }
}
