// Off by default: Paystack is stubbed, not implemented. Set
// PAYMENT_PROVIDER_PAYSTACK_ENABLED=true once PaystackProvider is built out.
export const PAYMENT_PROVIDER_PAYSTACK_ENABLED = process.env.PAYMENT_PROVIDER_PAYSTACK_ENABLED === 'true'
