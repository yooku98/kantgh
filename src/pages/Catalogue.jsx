import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import Filters from '../components/Filters'
import ProductGrid from '../components/ProductGrid'
import { fetchProducts } from '../lib/products'
import { PRICE_MAX } from '../data/constants'
import './Catalogue.css'

const emptyFilters = {
  brands: [],
  category: '',
  sizes: [],
  maxPrice: PRICE_MAX,
  search: '',
  sort: 'featured',
}

export default function Catalogue() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [filters, setFilters] = useState(() => ({
    ...emptyFilters,
    category: searchParams.get('category') || '',
    search: searchParams.get('q') || '',
  }))
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [showFilters, setShowFilters] = useState(false)

  // Fetch whenever filters change (server-side when Supabase is on).
  useEffect(() => {
    let active = true
    setLoading(true)
    fetchProducts(filters)
      .then((data) => active && setProducts(data))
      .catch((e) => console.error(e))
      .finally(() => active && setLoading(false))
    return () => {
      active = false
    }
  }, [filters])

  // Keep shareable URL params in sync for category + search.
  useEffect(() => {
    const next = {}
    if (filters.category) next.category = filters.category
    if (filters.search) next.q = filters.search
    setSearchParams(next, { replace: true })
  }, [filters.category, filters.search, setSearchParams])

  const patch = (p) => setFilters((f) => ({ ...f, ...p }))
  const reset = () => setFilters(emptyFilters)

  const activeCount = useMemo(
    () =>
      filters.brands.length +
      filters.sizes.length +
      (filters.category ? 1 : 0) +
      (filters.maxPrice < PRICE_MAX ? 1 : 0),
    [filters]
  )

  return (
    <div className="catalogue container">
      <header className="cat-header">
        <h1>Shop all shoes</h1>
        <p className="muted">Browse Accra's freshest drops. Tap any shoe to order on WhatsApp.</p>
      </header>

      <div className="cat-toolbar">
        <div className="search-box">
          <span className="search-ico">🔍</span>
          <input
            type="search"
            placeholder="Search Nike, Air Max, running…"
            value={filters.search}
            onChange={(e) => patch({ search: e.target.value })}
          />
        </div>

        <div className="toolbar-right">
          <button
            className="chip filter-toggle"
            onClick={() => setShowFilters((s) => !s)}
          >
            ⚙️ Filters {activeCount > 0 && <span className="nav-count">{activeCount}</span>}
          </button>
          <select
            className="sort-select"
            value={filters.sort}
            onChange={(e) => patch({ sort: e.target.value })}
          >
            <option value="featured">Featured</option>
            <option value="price-asc">Price: low to high</option>
            <option value="price-desc">Price: high to low</option>
          </select>
        </div>
      </div>

      <div className="cat-layout">
        <div className={`cat-filters ${showFilters ? 'show' : ''}`}>
          <Filters
            value={filters}
            onChange={patch}
            onReset={reset}
            resultCount={loading ? null : products.length}
          />
        </div>

        <div className="cat-results">
          {!loading && products.length === 0 ? (
            <div className="empty">
              <div className="emoji">🤔</div>
              <h3>No shoes match those filters</h3>
              <p>Try clearing a filter or widening your price range.</p>
              <button className="btn btn-outline" onClick={reset} style={{ marginTop: 12 }}>
                Clear filters
              </button>
            </div>
          ) : (
            <ProductGrid products={products} loading={loading} count={9} />
          )}
        </div>
      </div>
    </div>
  )
}
