// GET /api/products/:id — mirrors src/lib/products.js's fetchProductById,
// used by the product detail page.
import { eq } from 'drizzle-orm'
import { db } from '../../db/index.js'
import { products, vendors } from '../../db/schema.js'

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET')
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const { id } = req.query

  try {
    const rows = await db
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
      .where(eq(products.id, id))
      .limit(1)

    if (!rows.length) return res.status(404).json({ error: 'Not found' })
    return res.status(200).json(rows[0])
  } catch (err) {
    console.error('[api/products/:id]', err)
    return res.status(500).json({ error: 'Internal server error' })
  }
}
