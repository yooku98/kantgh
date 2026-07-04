import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import ProductGrid from '../components/ProductGrid'
import { useWishlist } from '../context/WishlistContext'
import { fetchProductsByIds } from '../lib/products'

export default function Wishlist() {
  const { ids } = useWishlist()
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [toast, setToast] = useState('')

  const idKey = [...ids].sort().join(',')

  useEffect(() => {
    let active = true
    setLoading(true)
    fetchProductsByIds([...ids])
      .then((data) => active && setProducts(data))
      .catch((e) => console.error(e))
      .finally(() => active && setLoading(false))
    return () => {
      active = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idKey])

  const notify = (msg) => {
    setToast(msg)
    setTimeout(() => setToast(''), 1800)
  }

  return (
    <div className="container" style={{ padding: '28px 16px 48px' }}>
      <header style={{ marginBottom: 20 }}>
        <h1 style={{ fontSize: '1.9rem', fontWeight: 900 }}>Your wishlist ❤️</h1>
        <p className="muted" style={{ marginTop: 6 }}>
          Saved shoes, ready to order whenever you are.
        </p>
      </header>

      {!loading && products.length === 0 ? (
        <div className="empty">
          <div className="emoji">🤍</div>
          <h3>No saved shoes yet</h3>
          <p>Tap the heart on any shoe to save it here.</p>
          <Link to="/catalogue" className="btn btn-primary" style={{ marginTop: 12 }}>
            Start shopping
          </Link>
        </div>
      ) : (
        <ProductGrid products={products} loading={loading} count={4} onNotify={notify} />
      )}

      {toast && <div className="toast">{toast}</div>}
    </div>
  )
}
