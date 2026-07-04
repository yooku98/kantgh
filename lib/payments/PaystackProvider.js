// Not yet implemented — same interface as CODProvider so getPaymentProvider
// callers (api/orders.js) don't need to change when this is filled in.
// Gated behind PAYMENT_PROVIDER_PAYSTACK_ENABLED (see config.js); the
// factory in index.js won't hand this out unless the flag is on.
export class PaystackProvider {
  async initiate() {
    throw new Error('PaystackProvider.initiate is not yet implemented.')
  }

  async verify() {
    throw new Error('PaystackProvider.verify is not yet implemented.')
  }
}
