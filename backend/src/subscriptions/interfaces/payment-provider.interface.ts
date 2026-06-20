export interface CheckoutOptions {
  userId: string;
  email: string;
  priceId: string;
  successUrl: string;
  cancelUrl: string;
  metadata?: Record<string, any>;
  trialDays?: number;
}

export interface SubscriptionUpdate {
  stripeSubscriptionId: string;
  status: string;
  currentPeriodEnd: Date;
  cancelAtPeriodEnd: boolean;
}

export interface PaymentProvider {
  /**
   * Create or retrieve a customer in the payment gateway
   */
  createCustomer(email: string, name?: string): Promise<string>;

  /**
   * Generate a checkout session URL for the user
   */
  createCheckoutSession(options: CheckoutOptions): Promise<{ url: string }>;

  /**
   * Create a portal session for the user to manage their subscription
   */
  createPortalSession(
    customerId: string,
    returnUrl: string,
  ): Promise<{ url: string }>;

  /**
   * Verify and parse a webhook event
   */
  verifyWebhook(
    payload: Buffer,
    signature: string,
    secret: string,
  ): Promise<any>;
}

export const PAYMENT_PROVIDER = 'PAYMENT_PROVIDER';
