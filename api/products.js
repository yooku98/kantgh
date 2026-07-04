// GET /api/products?brand=Nike,Adidas&category=running&sizes=41,42&maxPrice=1000&search=air&sort=price-asc&featured=true&limit=4
//
// Mirrors the filter/sort options src/lib/products.js already sends to
// Supabase, and returns the same product+vendor shape so the frontend swap
// in Phase D is a drop-in.
import { and, arrayOverlaps, asc, desc, eq, ilike, inArray, lte, or } from 'drizzle-orm'
import { db } from '../db/index.js'
import { products, vendors } from '../db/schema.js'

function toArray(value) {
  if (value == null) return []
  return Array.isArray(value) ? value : String(value).split(',').filter(Boolean)
}

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET')
    return res.status(405).json({ error: 'Method not allowed' })
  }

  try {
    const { category, sizes, maxPrice, search, sort, featured, limit } = req.query
    const brands = toArray(req.query.brand)

    const conditions = [eq(products.active, true), eq(vendors.active, true)]

    if (brands.length) conditions.push(inArray(products.brand, brands))
    if (category) conditions.push(eq(products.category, category))
    if (maxPrice != null) conditions.push(lte(products.price, String(maxPrice)))
    if (featured === 'true') conditions.push(eq(products.featured, true))

    const sizeList = toArray(sizes)
      .map(Number)
      .filter((n) => Number.isInteger(n))
    if (sizeList.length) conditions.push(arrayOverlaps(products.sizes, sizeList))

    if (search) {
      conditions.push(or(ilike(products.name, `%${search}%`), ilike(products.brand, `%${search}%`)))
    }

    const orderBy =
      sort === 'price-asc'
        ? [asc(products.price)]
        : sort === 'price-desc'
          ? [desc(products.price)]
          : [desc(products.featured), desc(products.createdAt)]

    let query = db
      .select({
        id: products.id,
        name: products.name,
        brand: products.brand,
        category: products.category,
        price: products.price,
        description: products.description,
        image_url: products.imageUrl,
        sizes: products.sizes,
        featured: products.featured,
        vendor: {
          id: vendors.id,
          name: vendors.name,
          whatsapp_number: vendors.whatsappNumber,
          active: vendors.active,
        },
      })
      .from(products)
      .innerJoin(vendors, eq(products.vendorId, vendors.id))
      .where(and(...conditions))
      .orderBy(...orderBy)

    if (limit != null) query = query.limit(Number(limit))

    const rows = await query
    return res.status(200).json(rows)
  } catch (err) {
    console.error('[api/products]', err)
    return res.status(500).json({ error: 'Internal server error' })
  }
}
