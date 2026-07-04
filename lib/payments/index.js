import { CODProvider } from './CODProvider.js'
import { PaystackProvider } from './PaystackProvider.js'
import { PAYMENT_PROVIDER_PAYSTACK_ENABLED } from './config.js'

const codProvider = new CODProvider()
const paystackProvider = new PaystackProvider()

// Selects the PaymentProvider for a given orders.payment_method value.
// Both providers implement { initiate(), verify() } so callers (currently
// api/orders.js) don't branch on the method beyond picking a provider.
export function getPaymentProvider(method) {
  if (method === 'paystack') {
    if (!PAYMENT_PROVIDER_PAYSTACK_ENABLED) {
      throw new Error('Paystack checkout is disabled (set PAYMENT_PROVIDER_PAYSTACK_ENABLED=true to enable).')
    }
    return paystackProvider
  }
  if (method === 'cod_cash' || method === 'cod_momo') {
    return codProvider
  }
  throw new Error(`Unknown payment method: ${method}`)
}

export { PAYMENT_PROVIDER_PAYSTACK_ENABLED }
