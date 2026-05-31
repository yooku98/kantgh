import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import ProductGrid from '../components/ProductGrid'
import { CATEGORIES } from '../data/constants'
import { fetchFeaturedProducts } from '../lib/products'
import './Home.css'

const HERO_CATEGORIES = ['sneakers', 'running', 'basketball', 'casual']

export default function Home() {
  const [featured, setFeatured] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    fetchFeaturedProducts(8)
      .then((data) => active && setFeatured(data))
      .catch((e) => console.error(e))
      .finally(() => active && setLoading(false))
    return () => {
      active = false
    }
  }, [])

  return (
    <div className="home">
      {/* Hero ------------------------------------------------------------- */}
      <section className="hero">
        <div className="container hero-inner">
          <div className="hero-copy">
            <span className="eyebrow">👟 Accra's shoe marketplace</span>
            <h1>
              Step out in <span className="hl">heat.</span>
              <br />
              Delivered across Accra.
            </h1>
            <p>
              Shop the freshest Nike, Adidas, Puma & New Balance from trusted local vendors.
              Order in one tap on WhatsApp — pay on delivery via Yango.
            </p>
            <div className="hero-cta">
              <Link to="/catalogue" className="btn btn-primary">
                Shop the drop
              </Link>
              <Link to="/catalogue?category=sneakers" className="btn btn-outline">
                Browse sneakers
              </Link>
            </div>
            <div className="hero-trust">
              <span>✅ No sign-up to browse</span>
              <span>💬 Order via WhatsApp</span>
              <span>🛵 Yango delivery</span>
            </div>
          </div>

          <div className="hero-art">
            <img
              src="https://images.unsplash.com/photo-1556906781-9a412961c28c?w=900&q=80"
              alt="Featured sneaker"
            />
            <div className="hero-art-badge">Pay on delivery</div>
          </div>
        </div>
      </section>

      {/* Categories ------------------------------------------------------- */}
      <section className="section container">
        <div className="section-head">
          <h2>Shop by category</h2>
          <Link to="/catalogue" className="link">
            View all →
          </Link>
        </div>
        <div className="cat-grid">
          {CATEGORIES.filter((c) => HERO_CATEGORIES.includes(c.value)).map((c) => (
            <Link key={c.value} to={`/catalogue?category=${c.value}`} className="cat-card">
              <span className="cat-emoji">{c.emoji}</span>
              <span className="cat-label">{c.label}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* Promo banner ----------------------------------------------------- */}
      <section className="container">
        <div className="promo">
          <div>
            <span className="eyebrow" style={{ color: '#ffd9bd' }}>
              For vendors
            </span>
            <h3>Sell your shoes. Zero inventory.</h3>
            <p>
              List your catalogue, get orders straight to WhatsApp, and source on demand. One
              flat monthly subscription — no commission per sale.
            </p>
          </div>
          <a href="#vendors" className="btn btn-dark">
            Become a vendor
          </a>
        </div>
      </section>

      {/* Trending --------------------------------------------------------- */}
      <section className="section container">
        <div className="section-head">
          <h2>🔥 Trending now</h2>
          <Link to="/catalogue" className="link">
            See all →
          </Link>
        </div>
        <ProductGrid products={featured} loading={loading} count={8} />
      </section>
    </div>
  )
}
