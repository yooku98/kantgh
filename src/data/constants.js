// Shared lookups used by filters, badges, and the catalogue.

export const BRANDS = [
  'Nike',
  'Adidas',
  'Puma',
  'New Balance',
  'Converse',
]

export const CATEGORIES = [
  { value: 'sneakers', label: 'Sneakers', emoji: '👟' },
  { value: 'running', label: 'Running', emoji: '🏃' },
  { value: 'basketball', label: 'Basketball', emoji: '🏀' },
  { value: 'casual', label: 'Casual', emoji: '🧢' },
  { value: 'formal', label: 'Formal', emoji: '👞' },
  { value: 'sandals', label: 'Sandals', emoji: '🩴' },
  { value: 'boots', label: 'Boots', emoji: '🥾' },
  { value: 'kids', label: 'Kids', emoji: '🧒' },
]

export const SIZES = [37, 38, 39, 40, 41, 42, 43, 44, 45, 46]

export const PRICE_MAX = 1500 // GHS — upper bound for the price slider

export const categoryLabel = (value) =>
  CATEGORIES.find((c) => c.value === value)?.label ?? value
