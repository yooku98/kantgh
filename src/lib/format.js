// Ghana cedi formatting.
const cedi = new Intl.NumberFormat('en-GH', {
  style: 'currency',
  currency: 'GHS',
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
})

export const formatPrice = (amount) => cedi.format(Number(amount) || 0)
