import ProductCard from './ProductCard'
import './ProductGrid.css'

function SkeletonCard() {
  return (
    <div className="card">
      <div className="skeleton" style={{ aspectRatio: '1 / 1', borderRadius: 0 }} />
      <div className="card-body">
        <div className="skeleton" style={{ height: 10, width: '40%' }} />
        <div className="skeleton" style={{ height: 14, width: '85%', marginTop: 6 }} />
        <div className="skeleton" style={{ height: 16, width: '50%', marginTop: 10 }} />
      </div>
    </div>
  )
}

export default function ProductGrid({ products = [], loading = false, count = 8 }) {
  if (loading) {
    return (
      <div className="product-grid">
        {Array.from({ length: count }).map((_, i) => (
          <SkeletonCard key={i} />
        ))}
      </div>
    )
  }

  return (
    <div className="product-grid">
      {products.map((p) => (
        <ProductCard key={p.id} product={p} />
      ))}
    </div>
  )
}
