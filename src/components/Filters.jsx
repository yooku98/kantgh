import { BRANDS, CATEGORIES, SIZES, PRICE_MAX } from '../data/constants'
import { formatPrice } from '../lib/format'
import './Filters.css'

// Controlled filter panel. `value` is the active filter object; `onChange`
// receives a partial patch to merge.
export default function Filters({ value, onChange, onReset, resultCount }) {
  const toggleArray = (key, item) => {
    const set = new Set(value[key])
    set.has(item) ? set.delete(item) : set.add(item)
    onChange({ [key]: [...set] })
  }

  return (
    <aside className="filters">
      <div className="filters-head">
        <h3>Filters</h3>
        <button className="filters-reset" onClick={onReset}>
          Clear all
        </button>
      </div>

      {resultCount != null && (
        <p className="filters-count muted">{resultCount} shoes</p>
      )}

      <section className="filter-group">
        <h4>Category</h4>
        <div className="chip-wrap">
          <button
            className={`chip ${!value.category ? 'active' : ''}`}
            onClick={() => onChange({ category: '' })}
          >
            All
          </button>
          {CATEGORIES.map((c) => (
            <button
              key={c.value}
              className={`chip ${value.category === c.value ? 'active' : ''}`}
              onClick={() => onChange({ category: value.category === c.value ? '' : c.value })}
            >
              {c.emoji} {c.label}
            </button>
          ))}
        </div>
      </section>

      <section className="filter-group">
        <h4>Brand</h4>
        <div className="chip-wrap">
          {BRANDS.map((b) => (
            <button
              key={b}
              className={`chip ${value.brands.includes(b) ? 'active' : ''}`}
              onClick={() => toggleArray('brands', b)}
            >
              {b}
            </button>
          ))}
        </div>
      </section>

      <section className="filter-group">
        <h4>Size (EU)</h4>
        <div className="size-wrap">
          {SIZES.map((s) => (
            <button
              key={s}
              className={`size-pill ${value.sizes.includes(s) ? 'active' : ''}`}
              onClick={() => toggleArray('sizes', s)}
            >
              {s}
            </button>
          ))}
        </div>
      </section>

      <section className="filter-group">
        <h4>Max price</h4>
        <input
          type="range"
          min="200"
          max={PRICE_MAX}
          step="50"
          value={value.maxPrice ?? PRICE_MAX}
          onChange={(e) => onChange({ maxPrice: Number(e.target.value) })}
          className="price-range"
        />
        <div className="price-labels">
          <span className="muted">{formatPrice(200)}</span>
          <strong>{formatPrice(value.maxPrice ?? PRICE_MAX)}</strong>
        </div>
      </section>
    </aside>
  )
}
