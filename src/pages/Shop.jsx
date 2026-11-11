import { useState, useEffect, useMemo } from 'react';
import { ProductDB } from '../lib/database';
import { CartState } from '../lib/cart';
import { WishlistState } from '../wishlist';
import FilterSidebar, { DEFAULT_PRICE_RANGE } from '../components/FilterSidebar';
import GlideSelect from '../components/GlideSelect';

const PAGE_SIZE_OPTIONS = [20, 60, 90];
const PAGE_SIZE_KEY = 'alken_shop_page_size';
const SORT_OPTIONS = [
  { value: 'featured', label: 'Featured' },
  { value: 'newest', label: 'Newest' },
  { value: 'price-asc', label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
  { value: 'name-asc', label: 'Name: A–Z' },
];
const PAGE_SIZE_SELECT_OPTIONS = PAGE_SIZE_OPTIONS.map((size) => ({
  value: String(size),
  label: String(size),
}));

function productBrand(p) {
  return p.brand || p.title.split(' ')[0] || '';
}

function readPageSize() {
  try {
    const raw = Number(localStorage.getItem(PAGE_SIZE_KEY));
    if (PAGE_SIZE_OPTIONS.includes(raw)) return raw;
  } catch (_) {}
  return 20;
}

function buildPageList(current, total) {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const pages = new Set([1, total, current, current - 1, current + 1]);
  if (current <= 3) [2, 3, 4].forEach((n) => pages.add(n));
  if (current >= total - 2) [total - 3, total - 2, total - 1].forEach((n) => pages.add(n));
  const sorted = [...pages].filter((n) => n >= 1 && n <= total).sort((a, b) => a - b);
  const result = [];
  sorted.forEach((n, i) => {
    if (i > 0 && n - sorted[i - 1] > 1) result.push('…');
    result.push(n);
  });
  return result;
}

export default function Shop({ onNavigate, onOpenProduct, categoryHint, onCartClick }) {
  const [category, setCategory] = useState(() => categoryHint || 'All');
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
  const [pageSize, setPageSize] = useState(readPageSize);
  const [page, setPage] = useState(1);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const [wishlist, setWishlist] = useState(() => WishlistState.list());

  const allProducts = useMemo(() => ProductDB.list('All'), []);
  const maxPrice = useMemo(
    () => Math.max(...allProducts.map((p) => p.price), DEFAULT_PRICE_RANGE.max),
    [allProducts],
  );

  const brands = useMemo(() => {
    const pool = category === 'All' ? allProducts : ProductDB.list(category);
    return [...new Set(pool.map(productBrand).filter(Boolean))].sort((a, b) => a.localeCompare(b));
  }, [allProducts, category]);

  useEffect(() => {
    if (categoryHint && categoryHint !== category) setCategory(categoryHint);
  }, [categoryHint]);

  useEffect(() => {
    setSelectedBrands((prev) => prev.filter((b) => brands.includes(b)));
  }, [brands]);

  useEffect(() => {
    const unsub = WishlistState.subscribe(setWishlist);
    return unsub;
  }, []);

  useEffect(() => {
    try {
      if (search) localStorage.setItem('alken_catalog_search', search);
      else localStorage.removeItem('alken_catalog_search');
    } catch (_) {}
  }, [search]);

  useEffect(() => {
    try { localStorage.setItem('alken_price_range', JSON.stringify(priceRange)); } catch (_) {}
  }, [priceRange]);

  useEffect(() => {
    try { localStorage.setItem(PAGE_SIZE_KEY, String(pageSize)); } catch (_) {}
  }, [pageSize]);

  const toggleWishlist = (id, e) => {
    e?.stopPropagation();
    WishlistState.toggle(id);
  };

  const items = useMemo(() => {
    let base = ProductDB.list(category).filter((p) =>
      p.price >= priceRange.min &&
      p.price <= priceRange.max &&
      (!inStockOnly || p.stock > 0),
    );

    if (selectedBrands.length > 0) {
      base = base.filter((p) => selectedBrands.includes(productBrand(p)));
    }

    if (search.trim()) {
      const q = search.trim().toLowerCase();
      base = base.filter((p) =>
        [p.title, p.description, p.category, productBrand(p), p.id]
          .join(' ')
          .toLowerCase()
          .includes(q),
      );
    }

    return [...base].sort((a, b) => {
      if (sortBy === 'price-asc') return a.price - b.price;
      if (sortBy === 'price-desc') return b.price - a.price;
      if (sortBy === 'name-asc') return a.title.localeCompare(b.title);
      if (sortBy === 'newest') return (b.id.includes('CUSTOM') ? 1 : 0) - (a.id.includes('CUSTOM') ? 1 : 0);
      return 0;
    });
  }, [category, priceRange, inStockOnly, selectedBrands, search, sortBy]);

  const totalPages = Math.max(1, Math.ceil(items.length / pageSize));

  useEffect(() => {
    setPage(1);
  }, [category, priceRange, inStockOnly, selectedBrands, search, sortBy, pageSize]);

  useEffect(() => {
    if (page > totalPages) setPage(totalPages);
  }, [page, totalPages]);

  const pageItems = useMemo(() => {
    const start = (page - 1) * pageSize;
    return items.slice(start, start + pageSize);
  }, [items, page, pageSize]);

  const rangeStart = items.length === 0 ? 0 : (page - 1) * pageSize + 1;
  const rangeEnd = Math.min(page * pageSize, items.length);
  const pageList = buildPageList(page, totalPages);

  const goToPage = (nextPage) => {
    const clamped = Math.min(Math.max(1, nextPage), totalPages);
    setPage(clamped);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const formatPrice = (n) => '$' + n.toLocaleString('en-US', { minimumFractionDigits: 0 });

  const clearFilters = () => {
    setCategory('All');
    setPriceRange(DEFAULT_PRICE_RANGE);
    setInStockOnly(false);
    setSelectedBrands([]);
    setSearch('');
    setPage(1);
  };

  const openProduct = (id) => {
    if (onOpenProduct) onOpenProduct(id);
    else onNavigate?.('shop');
  };

  const sidebarProps = {
    category,
    setCategory,
    priceRange,
    setPriceRange,
    inStockOnly,
    setInStockOnly,
    selectedBrands,
    setSelectedBrands,
    brands,
    onClear: clearFilters,
    itemCount: items.length,
    maxPrice,
  };

  return (
    <main className="shop-page-redesign" aria-labelledby="shop-title">
      <div className="shop-layout-container">
        <div className="shop-layout__sidebar-desktop">
          <FilterSidebar {...sidebarProps} />
        </div>

        {mobileFilterOpen && (
          <FilterSidebar
            {...sidebarProps}
            isOpen
            onClose={() => setMobileFilterOpen(false)}
          />
        )}

        <div className="shop-layout__content">
          <div className="shop-toolbar">
            <div className="shop-toolbar__left">
              <button
                type="button"
                className="mobile-filter-trigger"
                onClick={() => setMobileFilterOpen(true)}
                aria-label="Open filter menu"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" /></svg>
                <span>Filters</span>
                {(category !== 'All' || inStockOnly || selectedBrands.length > 0 || priceRange.min > 0 || priceRange.max < maxPrice) && (
                  <span className="filter-badge-dot" />
                )}
              </button>
              <span className="shop-toolbar__count">
                {items.length === 0 ? (
                  <>No products found</>
                ) : (
                  <>
                    Showing <strong>{rangeStart}–{rangeEnd}</strong> of <strong>{items.length}</strong>
                  </>
                )}
              </span>
            </div>

            <div className="shop-toolbar__right">
              <div className="shop-sort-wrap shop-sort-wrap--page-size">
                <span className="shop-sort-label" id="page-size-label">Per page:</span>
                <GlideSelect
                  options={PAGE_SIZE_SELECT_OPTIONS}
                  value={String(pageSize)}
                  onChange={(val) => setPageSize(Number(val))}
                  ariaLabel="Products per page"
                  placeholder="Per page"
                  className="shop-glide-select"
                />
              </div>
              <div className="shop-sort-wrap shop-sort-wrap--sort">
                <span className="shop-sort-label" id="sort-label">Sort by:</span>
                <GlideSelect
                  options={SORT_OPTIONS}
                  value={sortBy}
                  onChange={(val) => setSortBy(val)}
                  ariaLabel="Sort products"
                  placeholder="Sort by"
                  className="shop-glide-select"
                />
              </div>
            </div>
          </div>

          {(category !== 'All' || inStockOnly || selectedBrands.length > 0 || priceRange.min > 0 || priceRange.max < maxPrice || search) && (
            <div className="active-filters-bar" aria-label="Active filters">
              {category !== 'All' && (
                <span className="filter-chip">
                  Category: {category}
                  <button type="button" onClick={() => setCategory('All')} aria-label={`Remove category filter ${category}`}>×</button>
                </span>
              )}
              {selectedBrands.map((brand) => (
                <span key={brand} className="filter-chip">
                  Brand: {brand}
                  <button type="button" onClick={() => setSelectedBrands((prev) => prev.filter((b) => b !== brand))} aria-label={`Remove brand filter ${brand}`}>×</button>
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
                  Search: &ldquo;{search}&rdquo;
                  <button type="button" onClick={() => setSearch('')} aria-label="Clear search filter">×</button>
                </span>
              )}
              <button type="button" className="clear-all-chips" onClick={clearFilters}>
                Clear All
              </button>
            </div>
          )}

          <div className="product-grid-premium">
            {pageItems.map((p) => {
              const isWishlisted = wishlist.includes(p.id);
              const brandName = productBrand(p);
              return (
                <article
                  key={p.id}
                  className="product-card-premium"
                  role="link"
                  tabIndex={0}
                  aria-label={`View ${p.title}`}
                  onClick={() => openProduct(p.id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      openProduct(p.id);
                    }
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
                        <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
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
                            onCartClick?.();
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

          {items.length === 0 && (
            <div className="catalog-empty-state">
              <div className="empty-state-icon">
                <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" /></svg>
              </div>
              <h3>No products found</h3>
              <p>Try adjusting your filters, clearing search criteria, or selecting another category.</p>
              <button type="button" className="btn btn--primary" onClick={clearFilters}>
                Reset All Filters
              </button>
            </div>
          )}

          {items.length > 0 && (
            <nav className="shop-pagination" aria-label="Catalog pagination">
              <button
                type="button"
                className="shop-pagination__btn"
                disabled={page <= 1}
                onClick={() => goToPage(page - 1)}
              >
                Previous
              </button>

              <div className="shop-pagination__pages" role="list">
                {pageList.map((entry, idx) => (
                  entry === '…' ? (
                    <span key={`ellipsis-${idx}`} className="shop-pagination__ellipsis" aria-hidden="true">…</span>
                  ) : (
                    <button
                      key={entry}
                      type="button"
                      role="listitem"
                      className={`shop-pagination__page ${page === entry ? 'is-active' : ''}`}
                      aria-current={page === entry ? 'page' : undefined}
                      onClick={() => goToPage(entry)}
                    >
                      {entry}
                    </button>
                  )
                ))}
              </div>

              <button
                type="button"
                className="shop-pagination__btn"
                disabled={page >= totalPages}
                onClick={() => goToPage(page + 1)}
              >
                Next
              </button>
            </nav>
          )}
        </div>
      </div>
    </main>
  );
}
