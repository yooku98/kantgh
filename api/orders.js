// POST /api/orders — records an order created by "Order via WhatsApp".
// Mirrors src/lib/products.js's createOrder: productId + size are required,
// buyerId/buyerName/buyerPhone/note are optional (guests can order).
import { db } from '../db/index.js'
import { orders } from '../db/schema.js'
import { getPaymentProvider } from '../lib/payments/index.js'

const PAYMENT_METHODS = ['cod_cash', 'cod_momo', 'paystack']

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const { productId, buyerId, size, buyerName, buyerPhone, note, paymentMethod = 'cod_cash' } = req.body ?? {}

  if (!productId || !Number.isInteger(size)) {
    return res.status(400).json({ error: 'productId and integer size are required' })
  }
  if (!PAYMENT_METHODS.includes(paymentMethod)) {
    return res.status(400).json({ error: `paymentMethod must be one of: ${PAYMENT_METHODS.join(', ')}` })
  }

  let paymentStatus
  try {
    const provider = getPaymentProvider(paymentMethod)
    ;({ paymentStatus } = await provider.initiate({ method: paymentMethod }))
  } catch (err) {
    return res.status(400).json({ error: err.message })
  }

  try {
    const [row] = await db
      .insert(orders)
      .values({
        productId,
        buyerId: buyerId ?? null,
        size,
        buyerName: buyerName ?? null,
        buyerPhone: buyerPhone ?? null,
        note: note ?? null,
        paymentMethod,
        paymentStatus,
      })
      .returning({ id: orders.id })

    return res.status(201).json(row)
  } catch (err) {
    console.error('[api/orders]', err)
    return res.status(500).json({ error: 'Internal server error' })
  }
}
