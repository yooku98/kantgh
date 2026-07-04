import { sampleProducts } from '../data/sampleProducts'

// Talks to the Neon-backed api/ routes (api/products.js, api/products/[id].js,
// api/orders.js). Falls back to bundled sample data on any failure — network
// error, DATABASE_URL not configured server-side, etc. — so the app stays
// browsable with zero setup, same as the old Supabase-degrades-gracefully
// behavior.
async function apiFetch(path, options) {
  const res = await fetch(`/api${path}`, options)
  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    throw new Error(body.error || `Request to ${path} failed: ${res.status}`)
  }
  return res.json()
}

function toQueryString(filters = {}) {
  const params = new URLSearchParams()
  if (filters.brands?.length) params.set('brand', filters.brands.join(','))
  if (filters.category) params.set('category', filters.category)
  if (filters.maxPrice != null) params.set('maxPrice', filters.maxPrice)
  if (filters.sizes?.length) params.set('sizes', filters.sizes.join(','))
  if (filters.search) params.set('search', filters.search)
  if (filters.sort) params.set('sort', filters.sort)
  return params.toString()
}

// --- Client-side filtering for the sample fallback ------------------------
function applyFilters(list, { brands, category, sizes, maxPrice, search } = {}) {
  return list.filter((p) => {
    if (brands?.length && !brands.includes(p.brand)) return false
    if (category && p.category !== category) return false
    if (maxPrice != null && p.price > maxPrice) return false
    if (sizes?.length && !sizes.some((s) => (p.sizes || []).includes(s))) return false
    if (search) {
      const hay = `${p.brand} ${p.name} ${p.category}`.toLowerCase()
      if (!hay.includes(search.toLowerCase())) return false
    }
    return true
  })
}

function sortList(list, sort) {
  const arr = [...list]
  switch (sort) {
    case 'price-asc':
      return arr.sort((a, b) => a.price - b.price)
    case 'price-desc':
      return arr.sort((a, b) => b.price - a.price)
    default:
      return arr // "featured / newest" — keep seed order
  }
}

function sampleFallback(filters) {
  return sortList(applyFilters(sampleProducts, filters), filters.sort)
}

function warnFallback(context, err) {
  // eslint-disable-next-line no-console
  console.warn(`[Kantgh] ${context}, using sample data:`, err.message)
}

// --- Public API -----------------------------------------------------------

export async function fetchProducts(filters = {}) {
  try {
    return await apiFetch(`/products?${toQueryString(filters)}`)
  } catch (err) {
    warnFallback('/api/products unavailable', err)
    return sampleFallback(filters)
  }
}

export async function fetchFeaturedProducts(limit = 4) {
  try {
    return await apiFetch(`/products?featured=true&limit=${limit}`)
  } catch (err) {
    warnFallback('/api/products unavailable', err)
    return sampleProducts.filter((p) => p.featured).slice(0, limit)
  }
}

export async function fetchProductById(id) {
  try {
    return await apiFetch(`/products/${id}`)
  } catch (err) {
    warnFallback('/api/products/:id unavailable', err)
    return sampleProducts.find((p) => p.id === id) ?? null
  }
}

export async function fetchProductsByIds(ids = []) {
  if (!ids.length) return []
  try {
    const results = await Promise.all(ids.map((id) => apiFetch(`/products/${id}`)))
    return results
  } catch (err) {
    warnFallback('/api/products/:id unavailable', err)
    return sampleProducts.filter((p) => ids.includes(p.id))
  }
}

// Records an order row (best-effort) before the WhatsApp handoff.
// Never blocks the buyer: failures are swallowed so the chat still opens.
export async function createOrder({ productId, buyerId, size, buyerName, buyerPhone, note, paymentMethod }) {
  try {
    return await apiFetch('/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ productId, buyerId, size, buyerName, buyerPhone, note, paymentMethod }),
    })
  } catch (err) {
    // eslint-disable-next-line no-console
    console.warn('[Kantgh] Could not record order:', err.message)
    return null
  }
}
