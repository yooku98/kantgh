import { Link } from 'react-router-dom'
import { formatPrice } from '../lib/format'
import './ProductCard.css'

export default function ProductCard({ product }) {
  return (
    <Link to={`/product/${product.id}`} className="card">
      <div className="card-media">
        <img src={product.image_url} alt={`${product.brand} ${product.name}`} loading="lazy" />
        {product.featured && <span className="badge badge-orange card-badge">Trending</span>}
      </div>

      <div className="card-body">
        <span className="card-brand">{product.brand}</span>
        <h3 className="card-name">{product.name}</h3>
        <div className="card-foot">
          <span className="card-price">{formatPrice(product.price)}</span>
          <span className="card-sizes">{(product.sizes || []).length} sizes</span>
        </div>
      </div>
    </Link>
  )
}
