// GET /api/vendors/:id
import { eq } from 'drizzle-orm'
import { db } from '../../db/index.js'
import { vendors } from '../../db/schema.js'

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET')
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const { id } = req.query

  try {
    const rows = await db
      .select({
        id: vendors.id,
        name: vendors.name,
        whatsapp_number: vendors.whatsappNumber,
        subscription_tier: vendors.subscriptionTier,
        active: vendors.active,
      })
      .from(vendors)
      .where(eq(vendors.id, id))
      .limit(1)

    if (!rows.length) return res.status(404).json({ error: 'Not found' })
    return res.status(200).json(rows[0])
  } catch (err) {
    console.error('[api/vendors/:id]', err)
    return res.status(500).json({ error: 'Internal server error' })
  }
}
