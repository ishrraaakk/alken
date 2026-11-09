import { useState, useEffect, useMemo } from 'react';
import { ProductDB } from '../database';
import { CartState } from '../cart';
import FilterSidebar from '../components/FilterSidebar';
import '../components/FilterSidebar.css';

const DEFAULT_PRICE_RANGE = { min: 0, max: 5000 };

export default function Shop({ onNavigate }) {
  const [category, setCategory] = useState('All');
  const [search, setSearch] = useState(() => {
    try { return localStorage.getItem('alken_catalog_search') || ''; } catch (_) { return ''; }
  });
  const [priceRange, setPriceRange] = useState(() => {
    try {
      const raw = localStorage.getItem('alken_price_range');
      if (raw) return JSON.parse(raw);
    } catch (_) {}
    return DEFAULT_PRICE_RANGE;
  });
  const [inStockOnly, setInStockOnly] = useState(false);
  const [selectedBrands, setSelectedBrands] = useState([]);
  const [sortBy, setSortBy] = useState('featured');
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  const [wishlist, setWishlist] = useState(() => {
    try { return JSON.parse(localStorage.getItem('crouton_alpha_wishlist') || '[]'); } catch (_) { return []; }
  });

  const allProducts = useMemo(() => ProductDB.list('All'), [],);
  const maxPrice = useMemo(() => Math.max(...allProducts.map(p => p.price), 0), [allProducts]);

  const brands = useMemo(() => {
    const set = new Set();
    allProducts.forEach(p => {
      const brand = p.title.split(' ')[0];
      if (brand) set.add(brand);
    });
    return Array.from(set).sort();
  }, [allProducts]);

  const toggleWishlist = (id, e) => {
    e?.stopPropagation();
    setWishlist(prev => {
      const next = prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id];
      try { localStorage.setItem('crouton_alpha_wishlist', JSON.stringify(next)); } catch (_) {}
      return next;
    });
  };

  const items = useMemo(() => {
    let base = ProductDB.list(category).filter((p) =>
      p.price >= priceRange.min &&
      p.price <= priceRange.max &&
      (!inStockOnly || p.stock > 0)
    );

    if (selectedBrands.length > 0) {
      base = base.filter(p => selectedBrands.some(b => p.title.startsWith(b)));
    }

    if (search.trim()) {
      const q = search.trim().toLowerCase();
      base = base.filter((p) => (p.title + ' ' + p.description + ' ' + p.category + ' ' + p.id).toLowerCase().includes(q));
    }

    // Sorting
    return [...base].sort((a, b) => {
      if (sortBy === 'price-asc') return a.price - b.price;
      if (sortBy === 'price-desc') return b.price - a.price;
      if (sortBy === 'name-asc') return a.title.localeCompare(b.title);
      if (sortBy === 'newest') return (b.id.includes('CUSTOM') ? 1 : 0) - (a.id.includes('CUSTOM') ? 1 : 0);
      return 0; // 'featured'
    });
  }, [category, priceRange, inStockOnly, selectedBrands, search, sortBy]);

  useEffect(() => {
    try {
      if (search) localStorage.setItem('alken_catalog_search', search);
      else localStorage.removeItem('alken_catalog_search');
    } catch (_) {}
  }, [search]);

  useEffect(() => {
    try { localStorage.setItem('alken_price_range', JSON.stringify(priceRange)); } catch (_) {}
  }, [priceRange]);

  const formatPrice = (n) => '$' + n.toLocaleString('en-US', { minimumFractionDigits: 0 });

  const clearFilters = () => {
    setCategory('All');
    setPriceRange(DEFAULT_PRICE_RANGE);
    setInStockOnly(false);
    setSelectedBrands([]);
    setSearch('');
  };

  return (
    <main className="account shop-page-redesign" aria-labelledby="shop-title">
      {/* Main Two-Column Layout */}
      <div className="shop-layout-container">
        {/* Desktop Sidebar (always rendered, hidden via CSS on mobile) */}
        <div className="shop-layout__sidebar-desktop">
          <FilterSidebar
            category={category}
            setCategory={setCategory}
            priceRange={priceRange}
            setPriceRange={setPriceRange}
            inStockOnly={inStockOnly}
            setInStockOnly={setInStockOnly}
            selectedBrands={selectedBrands}
            setSelectedBrands={setSelectedBrands}
            brands={brands}
            onClear={clearFilters}
            itemCount={items.length}
            maxPrice={maxPrice}
          />
        </div>

        {/* Mobile Filter Drawer (only renders when open) */}
        {mobileFilterOpen && (
          <FilterSidebar
            category={category}
            setCategory={setCategory}
            priceRange={priceRange}
            setPriceRange={setPriceRange}
            inStockOnly={inStockOnly}
            setInStockOnly={setInStockOnly}
            selectedBrands={selectedBrands}
            setSelectedBrands={setSelectedBrands}
            brands={brands}
            onClear={clearFilters}
            itemCount={items.length}
            maxPrice={maxPrice}
            isOpen={true}
            onClose={() => setMobileFilterOpen(false)}
          />
        )}

        {/* Product Catalog Section */}
        <div className="shop-layout__content">
          {/* Shop Toolbar */}
          <div className="shop-toolbar">
            <div className="shop-toolbar__left">
              <button
                type="button"
                className="mobile-filter-trigger"
                onClick={() => setMobileFilterOpen(true)}
                aria-label="Open filter menu"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/></svg>
                <span>Filters</span>
                {(category !== 'All' || inStockOnly || selectedBrands.length > 0 || priceRange.min > 0 || priceRange.max < maxPrice) && (
                  <span className="filter-badge-dot" />
                )}
              </button>
              <span className="shop-toolbar__count">
                <strong>{items.length}</strong> product{items.length !== 1 ? 's' : ''} found
              </span>
            </div>

            <div className="shop-toolbar__right">
              <div className="shop-sort-wrap">
                <label htmlFor="sort-select" className="shop-sort-label">Sort by:</label>
                <select
                  id="sort-select"
                  className="shop-sort-select"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                >
                  <option value="featured">Featured</option>
                  <option value="newest">Newest</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                  <option value="name-asc">Name: A–Z</option>
                </select>
              </div>
            </div>
          </div>

          {/* Active Filter Chips */}
          {(category !== 'All' || inStockOnly || selectedBrands.length > 0 || priceRange.min > 0 || priceRange.max < maxPrice || search) && (
            <div className="active-filters-bar" aria-label="Active filters">
              {category !== 'All' && (
                <span className="filter-chip">
                  Category: {category}
                  <button type="button" onClick={() => setCategory('All')} aria-label={`Remove category filter ${category}`}>×</button>
                </span>
              )}
              {selectedBrands.map(brand => (
                <span key={brand} className="filter-chip">
                  Brand: {brand}
                  <button type="button" onClick={() => setSelectedBrands(prev => prev.filter(b => b !== brand))} aria-label={`Remove brand filter ${brand}`}>×</button>
                </span>
              ))}
              {(priceRange.min > 0 || priceRange.max < maxPrice) && (
                <span className="filter-chip">
                  Price: ${priceRange.min} - ${priceRange.max}
                  <button type="button" onClick={() => setPriceRange(DEFAULT_PRICE_RANGE)} aria-label="Reset price filter">×</button>
                </span>
              )}
              {inStockOnly && (
                <span className="filter-chip">
                  In Stock Only
                  <button type="button" onClick={() => setInStockOnly(false)} aria-label="Remove stock filter">×</button>
                </span>
              )}
              {search && (
                <span className="filter-chip">
                  Search: "{search}"
                  <button type="button" onClick={() => setSearch('')} aria-label="Clear search filter">×</button>
                </span>
              )}
              <button type="button" className="clear-all-chips" onClick={clearFilters}>
                Clear All
              </button>
            </div>
          )}

          {/* Product Grid */}
          <div className="product-grid-premium">
            {items.map((p) => {
              const isWishlisted = wishlist.includes(p.id);
              const brandName = p.title.split(' ')[0];
              return (
                <article
                  key={p.id}
                  className="product-card-premium"
                  onClick={() => {
                    // Navigate to product detail or trigger quick view if desired
                    onNavigate('shop');
                  }}
                >
                  <div className="product-card__image-container">
                    <span className="product-card__brand-badge">{p.category}</span>
                    <button
                      type="button"
                      className={`product-card__wishlist-btn ${isWishlisted ? 'is-wishlisted' : ''}`}
                      onClick={(e) => toggleWishlist(p.id, e)}
                      aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
                    >
                      <svg width="18" height="18" viewBox="0 0 24 24" fill={isWishlisted ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M12 21s-7.5-4.6-10-9C.4 8.9 2.2 5.5 5.4 5c1.9-.3 3.7.5 4.6 2.1.9-1.6 2.7-2.4 4.6-2.1 3.2.5 5 3.9 3.4 7-2.5 4.4-6 9-6 9z" />
                      </svg>
                    </button>
                    <img
                      className="product-card__img"
                      src={p.imageUrl}
                      alt={p.title}
                      loading="lazy"
                    />
                  </div>

                  <div className="product-card__content">
                    <div className="product-card__meta-top">
                      <span className="product-card__brand">{brandName}</span>
                      <span className={`product-card__stock-status ${p.stock === 0 ? 'is-out' : 'is-in'}`}>
                        {p.stock === 0 ? 'Out of Stock' : `In stock · ${p.stock}`}
                      </span>
                    </div>

                    <h3 className="product-card__name" title={p.title}>{p.title}</h3>
                    <p className="product-card__desc">{p.description}</p>

                    <div className="product-card__footer">
                      <div className="product-card__price-wrap">
                        <span className="product-card__current-price">{formatPrice(p.price)}</span>
                        <span className="product-card__currency">USD</span>
                      </div>
                      <button
                        type="button"
                        className="product-card__add-btn"
                        disabled={p.stock === 0}
                        onClick={(e) => {
                          e.stopPropagation();
                          if (CartState.qtyOf(p.id) < p.stock) {
                            CartState.add(p.id, 1);
                          }
                        }}
                        aria-label={`Add ${p.title} to cart`}
                      >
                        {p.stock === 0 ? 'Unavailable' : 'Add to Cart'}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Empty State */}
          {items.length === 0 && (
            <div className="catalog-empty-state">
              <div className="empty-state-icon">
                <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
              </div>
              <h3>No products found</h3>
              <p>Try adjusting your filters, clearing search criteria, or selecting another category.</p>
              <button type="button" className="btn btn--primary" onClick={clearFilters}>
                Reset All Filters
              </button>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
