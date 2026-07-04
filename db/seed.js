// Demo fixtures — same vendors/products/ids as supabase/schema.sql, so the
// Neon database matches sampleProducts.js while both back ends coexist.
// Run with: DATABASE_URL=... node db/seed.js
import { db } from './index.js'
import { vendors, products } from './schema.js'

const demoVendors = [
  { id: '11111111-1111-1111-1111-111111111111', name: 'SolePlug Accra', whatsappNumber: '233241112233', subscriptionTier: 'pro', active: true },
  { id: '22222222-2222-2222-2222-222222222222', name: 'Osu Kicks', whatsappNumber: '233205556677', subscriptionTier: 'premium', active: true },
  { id: '33333333-3333-3333-3333-333333333333', name: 'East Legon Drip', whatsappNumber: '233277889900', subscriptionTier: 'basic', active: true },
]

const demoProducts = [
  { id: 'a0000000-0000-0000-0000-000000000001', vendorId: '11111111-1111-1111-1111-111111111111', name: 'Air Max 270', brand: 'Nike', category: 'sneakers', price: '950.00', description: 'Iconic Nike Air cushioning with a breathable mesh upper. All-day comfort for the Accra streets.', imageUrl: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&q=80', sizes: [40, 41, 42, 43, 44], featured: true },
  { id: 'a0000000-0000-0000-0000-000000000002', vendorId: '11111111-1111-1111-1111-111111111111', name: 'Ultraboost Light', brand: 'Adidas', category: 'running', price: '1100.00', description: 'Responsive Boost midsole built for distance. Lightweight Primeknit upper hugs the foot.', imageUrl: 'https://images.unsplash.com/photo-1608231387042-66d1773070a5?w=800&q=80', sizes: [39, 40, 41, 42, 43, 44, 45], featured: true },
  { id: 'a0000000-0000-0000-0000-000000000003', vendorId: '22222222-2222-2222-2222-222222222222', name: 'RS-X Suede', brand: 'Puma', category: 'casual', price: '720.00', description: 'Bold chunky silhouette with retro running DNA. A statement everyday sneaker.', imageUrl: 'https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?w=800&q=80', sizes: [40, 41, 42, 43], featured: true },
  { id: 'a0000000-0000-0000-0000-000000000004', vendorId: '22222222-2222-2222-2222-222222222222', name: '574 Core', brand: 'New Balance', category: 'casual', price: '680.00', description: 'The timeless 574. Suede and mesh with ENCAP cushioning for all-day support.', imageUrl: 'https://images.unsplash.com/photo-1539185441755-769473a23570?w=800&q=80', sizes: [39, 40, 41, 42, 43, 44], featured: true },
  { id: 'a0000000-0000-0000-0000-000000000005', vendorId: '11111111-1111-1111-1111-111111111111', name: "Air Force 1 '07", brand: 'Nike', category: 'sneakers', price: '890.00', description: 'The hoops original. Crisp leather, classic cupsole, clean all-white finish.', imageUrl: 'https://images.unsplash.com/photo-1597248881519-db089d3744a5?w=800&q=80', sizes: [38, 39, 40, 41, 42, 43, 44, 45], featured: true },
  { id: 'a0000000-0000-0000-0000-000000000006', vendorId: '33333333-3333-3333-3333-333333333333', name: 'Suede Classic XXI', brand: 'Puma', category: 'casual', price: '540.00', description: 'A street-culture icon since 1968. Soft suede upper and signature formstrip.', imageUrl: 'https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?w=800&q=80', sizes: [40, 41, 42, 43, 44], featured: false },
  { id: 'a0000000-0000-0000-0000-000000000007', vendorId: '22222222-2222-2222-2222-222222222222', name: 'LeBron Witness 8', brand: 'Nike', category: 'basketball', price: '1250.00', description: 'Court-ready cushioning and lockdown support. Built for explosive play.', imageUrl: 'https://images.unsplash.com/photo-1556906781-9a412961c28c?w=800&q=80', sizes: [41, 42, 43, 44, 45, 46], featured: false },
  { id: 'a0000000-0000-0000-0000-000000000008', vendorId: '33333333-3333-3333-3333-333333333333', name: 'Forum Low', brand: 'Adidas', category: 'sneakers', price: '760.00', description: 'Basketball heritage meets everyday style. Adjustable ankle strap, premium leather.', imageUrl: 'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?w=800&q=80', sizes: [39, 40, 41, 42, 43], featured: false },
  { id: 'a0000000-0000-0000-0000-000000000009', vendorId: '11111111-1111-1111-1111-111111111111', name: 'Fresh Foam X 1080', brand: 'New Balance', category: 'running', price: '1180.00', description: 'Plush Fresh Foam X cushioning for long, smooth miles. Premium daily trainer.', imageUrl: 'https://images.unsplash.com/photo-1460353581641-37baddab0fa2?w=800&q=80', sizes: [40, 41, 42, 43, 44, 45], featured: false },
  { id: 'a0000000-0000-0000-0000-000000000010', vendorId: '22222222-2222-2222-2222-222222222222', name: 'Chuck 70 Hi', brand: 'Converse', category: 'casual', price: '590.00', description: 'Vintage details, premium canvas, and a cushioned OrthoLite insole. A wardrobe staple.', imageUrl: 'https://images.unsplash.com/photo-1607522370275-f14206abe5d3?w=800&q=80', sizes: [38, 39, 40, 41, 42, 43, 44], featured: false },
  { id: 'a0000000-0000-0000-0000-000000000011', vendorId: '33333333-3333-3333-3333-333333333333', name: 'Gazelle Bold', brand: 'Adidas', category: 'casual', price: '700.00', description: 'Elevated platform twist on the terrace classic. Suede upper, bold colour blocking.', imageUrl: 'https://images.unsplash.com/photo-1518002171953-a080ee817e1f?w=800&q=80', sizes: [37, 38, 39, 40, 41, 42], featured: false },
  { id: 'a0000000-0000-0000-0000-000000000012', vendorId: '11111111-1111-1111-1111-111111111111', name: 'Pegasus 41', brand: 'Nike', category: 'running', price: '1020.00', description: 'The workhorse trainer. ReactX foam and dual Air Zoom units for a springy ride.', imageUrl: 'https://images.unsplash.com/photo-1543508282-6319a3e2621f?w=800&q=80', sizes: [40, 41, 42, 43, 44, 45, 46], featured: false },
]

async function seed() {
  for (const v of demoVendors) {
    await db
      .insert(vendors)
      .values(v)
      .onConflictDoUpdate({
        target: vendors.id,
        set: { name: v.name, whatsappNumber: v.whatsappNumber, subscriptionTier: v.subscriptionTier, active: v.active },
      })
  }

  for (const p of demoProducts) {
    await db
      .insert(products)
      .values(p)
      .onConflictDoUpdate({
        target: products.id,
        set: {
          name: p.name,
          brand: p.brand,
          category: p.category,
          price: p.price,
          description: p.description,
          imageUrl: p.imageUrl,
          sizes: p.sizes,
          featured: p.featured,
        },
      })
  }

  console.log(`Seeded ${demoVendors.length} vendors and ${demoProducts.length} products.`)
}

seed()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err)
    process.exit(1)
  })
