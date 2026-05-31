import { supabase, isSupabaseConfigured } from './supabase'
import { sampleProducts } from '../data/sampleProducts'

// Single product-select shape, reused so Supabase rows and sample rows match.
const SELECT = `
  id, name, brand, category, price, description, image_url, sizes, featured,
  vendor:vendors ( id, name, whatsapp_number, active )
`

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

// --- Public API -----------------------------------------------------------

export async function fetchProducts(filters = {}) {
  if (!isSupabaseConfigured) {
    let list = applyFilters(sampleProducts, filters)
    return sortList(list, filters.sort)
  }

  let query = supabase.from('products').select(SELECT).eq('active', true)

  if (filters.brands?.length) query = query.in('brand', filters.brands)
  if (filters.category) query = query.eq('category', filters.category)
  if (filters.maxPrice != null) query = query.lte('price', filters.maxPrice)
  if (filters.sizes?.length) query = query.overlaps('sizes', filters.sizes)
  if (filters.search) {
    query = query.or(`name.ilike.%${filters.search}%,brand.ilike.%${filters.search}%`)
  }

  if (filters.sort === 'price-asc') query = query.order('price', { ascending: true })
  else if (filters.sort === 'price-desc') query = query.order('price', { ascending: false })
  else query = query.order('featured', { ascending: false }).order('created_at', { ascending: false })

  const { data, error } = await query
  if (error) throw error
  return data ?? []
}

export async function fetchFeaturedProducts(limit = 4) {
  if (!isSupabaseConfigured) {
    return sampleProducts.filter((p) => p.featured).slice(0, limit)
  }
  const { data, error } = await supabase
    .from('products')
    .select(SELECT)
    .eq('active', true)
    .eq('featured', true)
    .limit(limit)
  if (error) throw error
  return data ?? []
}

export async function fetchProductById(id) {
  if (!isSupabaseConfigured) {
    return sampleProducts.find((p) => p.id === id) ?? null
  }
  const { data, error } = await supabase
    .from('products')
    .select(SELECT)
    .eq('id', id)
    .maybeSingle()
  if (error) throw error
  return data
}

export async function fetchProductsByIds(ids = []) {
  if (!ids.length) return []
  if (!isSupabaseConfigured) {
    return sampleProducts.filter((p) => ids.includes(p.id))
  }
  const { data, error } = await supabase.from('products').select(SELECT).in('id', ids)
  if (error) throw error
  return data ?? []
}

// Records an order row (best-effort) before the WhatsApp handoff.
// Never blocks the buyer: failures are swallowed so the chat still opens.
export async function createOrder({ productId, buyerId, size, buyerName, buyerPhone, note }) {
  if (!isSupabaseConfigured) return null
  const { data, error } = await supabase
    .from('orders')
    .insert({
      product_id: productId,
      buyer_id: buyerId ?? null,
      size,
      buyer_name: buyerName ?? null,
      buyer_phone: buyerPhone ?? null,
      note: note ?? null,
    })
    .select('id')
    .maybeSingle()
  if (error) {
    // eslint-disable-next-line no-console
    console.warn('[Kantgh] Could not record order:', error.message)
    return null
  }
  return data
}
