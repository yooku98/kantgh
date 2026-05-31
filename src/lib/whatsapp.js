import { formatPrice } from './format'

// Builds the wa.me deep link with a pre-filled order message that the buyer
// sends to the vendor. Delivery (Yango) is dispatched manually by the vendor.
export function buildWhatsappOrderLink(product, size, buyer = {}) {
  const vendor = product.vendor || {}
  const number = (vendor.whatsapp_number || '').replace(/[^\d]/g, '')

  const lines = [
    `Hi ${vendor.name || 'there'}! 👋 I'd like to order from Kantgh:`,
    '',
    `👟 *${product.brand} ${product.name}*`,
    `📏 Size: EU ${size}`,
    `💵 Price: ${formatPrice(product.price)}`,
  ]

  if (buyer.name) lines.push(`🙋 Name: ${buyer.name}`)
  if (buyer.area) lines.push(`📍 Delivery area (Accra): ${buyer.area}`)

  lines.push('', 'Is this available? I can pay on delivery via Yango. 🙏')

  const text = encodeURIComponent(lines.join('\n'))
  return `https://wa.me/${number}?text=${text}`
}
