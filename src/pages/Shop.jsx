import { useState, useEffect } from 'react';
import { ProductDB } from '../lib/database';
import { CartState } from '../lib/cart';

export default function Shop({ onNavigate }) {
  const [category, setCategory] = useState('All');
  const [search, setSearch] = useState(() => {
    try { return localStorage.getItem('alken_catalog_search') || ''; } catch (_) { return ''; }
  });
  const categories = ProductDB.categories();
  const baseItems = ProductDB.list(category);
  const items = search.trim()
    ? baseItems.filter((p) => (p.title + ' ' + p.description + ' ' + p.category + ' ' + p.id).toLowerCase().includes(search.trim().toLowerCase()))
    : baseItems;

  useEffect(() => {
    try {
      if (search) localStorage.setItem('alken_catalog_search', search);
      else localStorage.removeItem('alken_catalog_search');
    } catch (_) {}
  }, [search]);

  const formatPrice = (n) => '$' + n.toLocaleString('en-US', { minimumFractionDigits: 0 });

  return (
    <main className="account" aria-labelledby="shop-title">
      <div className="account__card account__card--dashboard">
        <p className="account__eyebrow">ALKEN TECH SERVICES — Shop</p>
        <h2 className="account__title" id="shop-title">Shop All Goods</h2>
        <p className="account__sub">The full catalog. Filter by category, search, and add to your cart — every product on the homepage is here, plus anything new.</p>

        <div className="admin__search" style={{ marginBottom: '1rem' }}>
          <input type="search" placeholder="Search products…" value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Search products" />
        </div>

        <div className="filter-bar" role="tablist" aria-label="Filter by category">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              className={`filter-pill ${cat === category ? 'filter-pill--active' : ''}`}
              role="tab"
              aria-selected={cat === category}
              onClick={() => setCategory(cat)}
            >
              {cat} <span className="filter-pill__count">{ProductDB.count(cat)}</span>
            </button>
          ))}
        </div>

        <p className="catalog__count">{items.length} items — {category}{search ? ` — "${search}"` : ''}</p>

        <div className="product-grid" style={{ marginTop: '2rem' }}>
          {items.map((p) => (
            <article key={p.id} className="product-card">
              <div className="product-card__image-wrap">
                <img className="product-card__image" src={p.imageUrl} alt={p.title} loading="lazy" />
                <span className="product-card__category">{p.category}</span>
              </div>
              <div className="product-card__body">
                <h3 className="product-card__title">{p.title}</h3>
                <p className="product-card__description">{p.description}</p>
                <p className={`product-card__stock ${p.stock === 0 ? 'product-card__stock--out' : ''}`}>
                  {p.stock === 0 ? 'Out of Stock' : 'In stock · ' + p.stock}
                </p>
                <div className="product-card__footer">
                  <p className="product-card__price">{formatPrice(p.price)} <span>USD</span></p>
                  <span className="product-card__actions">
                    <button className="btn--add" type="button" data-add={p.id} disabled={p.stock === 0} onClick={() => { if (CartState.qtyOf(p.id) < p.stock) CartState.add(p.id, 1); }}>
                      {p.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
                    </button>
                  </span>
                </div>
              </div>
            </article>
          ))}
        </div>

        {items.length === 0 && <p className="catalog__empty">No goods match. Try clearing the search or picking another category.</p>}

        <div className="dash__actions">
          <button className="btn btn--ghost btn--large" type="button" onClick={() => onNavigate('home')}>Back to Home</button>
        </div>
      </div>
    </main>
  );
}
