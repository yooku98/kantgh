import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { fetchProductById, createOrder } from '../lib/products'
import { buildWhatsappOrderLink } from '../lib/whatsapp'
import { formatPrice } from '../lib/format'
import { categoryLabel } from '../data/constants'
import './ProductDetail.css'

export default function ProductDetail() {
  const { id } = useParams()

  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)
  const [size, setSize] = useState(null)
  const [area, setArea] = useState('')
  const [sizeError, setSizeError] = useState(false)

  useEffect(() => {
    let active = true
    setLoading(true)
    setNotFound(false)
    fetchProductById(id)
      .then((data) => {
        if (!active) return
        if (!data) setNotFound(true)
        setProduct(data)
      })
      .catch((e) => {
        console.error(e)
        if (active) setNotFound(true)
      })
      .finally(() => active && setLoading(false))
    return () => {
      active = false
    }
  }, [id])

  const handleOrder = async () => {
    if (!size) {
      setSizeError(true)
      return
    }
    // Best-effort: record the order (no-op in demo mode), then hand off to WhatsApp.
    await createOrder({
      productId: product.id,
      size,
      note: area ? `Delivery area: ${area}` : null,
    })
    const link = buildWhatsappOrderLink(product, size, { area })
    window.open(link, '_blank', 'noopener')
  }

  if (loading) {
    return (
      <div className="container pdp">
        <div className="pdp-grid">
          <div className="skeleton" style={{ aspectRatio: '1 / 1', borderRadius: 16 }} />
          <div>
            <div className="skeleton" style={{ height: 18, width: '30%' }} />
            <div className="skeleton" style={{ height: 30, width: '70%', marginTop: 12 }} />
            <div className="skeleton" style={{ height: 24, width: '40%', marginTop: 16 }} />
            <div className="skeleton" style={{ height: 120, width: '100%', marginTop: 24 }} />
          </div>
        </div>
      </div>
    )
  }

  if (notFound || !product) {
    return (
      <div className="container empty">
        <div className="emoji">👟</div>
        <h3>Shoe not found</h3>
        <p>It may have sold out or been removed.</p>
        <Link to="/catalogue" className="btn btn-primary" style={{ marginTop: 12 }}>
          Back to shop
        </Link>
      </div>
    )
  }

  return (
    <div className="container pdp">
      <nav className="crumbs muted">
        <Link to="/">Home</Link> <span>/</span>{' '}
        <Link to="/catalogue">Shop</Link> <span>/</span> <span>{product.name}</span>
      </nav>

      <div className="pdp-grid">
        <div className="pdp-media">
          <img src={product.image_url} alt={`${product.brand} ${product.name}`} />
          {product.featured && <span className="badge badge-orange pdp-badge">Trending</span>}
        </div>

        <div className="pdp-info">
          <span className="pdp-brand">{product.brand}</span>
          <h1>{product.name}</h1>

          <div className="pdp-meta">
            <span className="chip">{categoryLabel(product.category)}</span>
            {product.vendor?.name && (
              <span className="pdp-vendor">Sold by {product.vendor.name}</span>
            )}
          </div>

          <div className="pdp-price">{formatPrice(product.price)}</div>

          {product.description && <p className="pdp-desc">{product.description}</p>}

          {/* Size picker -------------------------------------------------- */}
          <div className="pdp-sizes">
            <div className="pdp-sizes-head">
              <h4>Select size (EU)</h4>
              {sizeError && <span className="size-error">Pick a size first</span>}
            </div>
            <div className="size-wrap pdp-size-wrap">
              {(product.sizes || []).map((s) => (
                <button
                  key={s}
                  className={`size-pill ${size === s ? 'active' : ''}`}
                  onClick={() => {
                    setSize(s)
                    setSizeError(false)
                  }}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          {/* Optional delivery area --------------------------------------- */}
          <label className="pdp-area">
            <span>Delivery area in Accra (optional)</span>
            <input
              type="text"
              placeholder="e.g. East Legon, Osu, Spintex"
              value={area}
              onChange={(e) => setArea(e.target.value)}
            />
          </label>

          {/* CTA ---------------------------------------------------------- */}
          <div className="pdp-cta">
            <button className="btn btn-whatsapp btn-block" onClick={handleOrder}>
              <WaIcon /> Order via WhatsApp
            </button>
          </div>

          <ul className="pdp-perks">
            <li>💬 Order confirms instantly on the vendor's WhatsApp</li>
            <li>🛵 Delivered across Accra via Yango</li>
            <li>💵 Pay on delivery — no online payment needed</li>
          </ul>
        </div>
      </div>
    </div>
  )
}

function WaIcon() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true">
      <path d="M12 2a10 10 0 0 0-8.6 15l-1.3 4.8 4.9-1.3A10 10 0 1 0 12 2zm0 18.2c-1.6 0-3.1-.4-4.4-1.2l-.3-.2-2.9.8.8-2.8-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.7-6.1c-.3-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.6.8-.8 1-.3.2-.6.1a6.7 6.7 0 0 1-2-1.2 7.5 7.5 0 0 1-1.4-1.7c-.1-.3 0-.4.1-.6l.4-.5c.1-.2.2-.3.3-.5s0-.4 0-.5-.6-1.4-.8-1.9-.4-.5-.6-.5h-.5a1 1 0 0 0-.7.3 2.8 2.8 0 0 0-.9 2.1c0 1.3.9 2.5 1 2.7s1.8 2.8 4.4 3.9c1.6.7 2.2.7 3 .6.5-.1 1.5-.6 1.7-1.2s.2-1.1.2-1.2-.2-.2-.5-.3z" />
    </svg>
  )
}
