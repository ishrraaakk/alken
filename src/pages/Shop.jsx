import { useState, useEffect, useMemo } from 'react';
import { ProductDB } from '../lib/database';
import { CartState } from '../lib/cart';
import { WishlistState } from '../wishlist';
import FilterSidebar, { DEFAULT_PRICE_RANGE } from '../components/FilterSidebar';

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

  const [wishlist, setWishlist] = useState(() => WishlistState.list());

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

  useEffect(() => {
    const unsub = WishlistState.subscribe(setWishlist);
    return unsub;
  }, []);

  const toggleWishlist = (id, e) => {
    e?.stopPropagation();
    WishlistState.toggle(id);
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

function formatPrice(n) {
  return '$' + n.toLocaleString('en-US', { minimumFractionDigits: 0 });
}

function matchesQuery(product, query) {
  if (!query) return true;
  const haystack = [product.title, product.description, product.category, product.brand, product.id]
    .join(' ')
    .toLowerCase();
  return query.split(/\s+/).filter(Boolean).every((token) => haystack.includes(token));
}

function sortProducts(list, sort) {
  const next = [...list];
  switch (sort) {
    case 'price-asc':
      return next.sort((a, b) => a.price - b.price);
    case 'price-desc':
      return next.sort((a, b) => b.price - a.price);
    case 'name-asc':
      return next.sort((a, b) => a.title.localeCompare(b.title));
    case 'stock-desc':
      return next.sort((a, b) => b.stock - a.stock);
    default:
      return next;
  }
}

function normalizePriceRange(minStr, maxStr, bounds) {
  let min = Number(minStr);
  let max = Number(maxStr);
  if (!Number.isFinite(min)) min = bounds.min;
  if (!Number.isFinite(max)) max = bounds.max;
  min = Math.max(0, min);
  max = Math.max(0, max);
  if (min > max) [min, max] = [max, min];
  return { min, max };
}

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
      )}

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
      )}

      {showMobileChrome && (
        <button type="button" className="btn btn--primary shop-sheet__apply" onClick={onCloseMobile}>
          Show {itemsCount} {itemsCount === 1 ? 'product' : 'products'}
        </button>
      )}
    </div>
  );
}

export default function Shop({ onCartClick, onOpenProduct, categoryHint }) {
  const categories = useMemo(
    () => ProductDB.categories().filter((cat) => cat !== 'All'),
    [],
  );
  const priceBounds = useMemo(() => {
    const prices = ProductDB.list('All').map((p) => p.price);
    return {
      min: prices.length ? Math.min(...prices) : 0,
      max: prices.length ? Math.max(...prices) : 0,
    };
  }, []);

  const saved = useMemo(() => loadShopFilters(), []);

  const [search, setSearch] = useState(() => {
    try {
      return localStorage.getItem('alken_catalog_search') || saved.search || '';
    } catch (_) {
      return saved.search || '';
    }
  });
  const deferredSearch = useDeferredValue(search.trim().toLowerCase());
  const [category, setCategory] = useState(() => {
    if (categoryHint) return categoryHint;
    return saved.category || 'All';
  });
  const [brand, setBrand] = useState(saved.brand || 'All');
  const [availability, setAvailability] = useState(saved.availability || 'all');
  const [sort, setSort] = useState(saved.sort || 'featured');
  const [priceMin, setPriceMin] = useState(
    saved.priceMin != null ? String(saved.priceMin) : String(priceBounds.min),
  );
  const [priceMax, setPriceMax] = useState(
    saved.priceMax != null ? String(saved.priceMax) : String(priceBounds.max),
  );
  const [addedId, setAddedId] = useState(null);
  const [filtersOpen, setFiltersOpen] = useState(false);

  useEffect(() => {
    if (categoryHint && categoryHint !== category) setCategory(categoryHint);
  }, [categoryHint]);

  useEffect(() => {
    try {
      if (search) localStorage.setItem('alken_catalog_search', search);
      else localStorage.removeItem('alken_catalog_search');
    } catch (_) {}
  }, [search]);

  useEffect(() => {
    saveShopFilters({
      search,
      category,
      brand,
      availability,
      sort,
      priceMin: Number(priceMin),
      priceMax: Number(priceMax),
    });
  }, [search, category, brand, availability, sort, priceMin, priceMax]);

  useEffect(() => {
    const y = saved.scrollY || 0;
    if (y > 0) {
      const t = window.setTimeout(() => window.scrollTo({ top: y, behavior: 'auto' }), 40);
      saveShopFilters({ scrollY: 0 });
      return () => window.clearTimeout(t);
    }
  }, []);

  useEffect(() => {
    if (!filtersOpen) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setFiltersOpen(false);
    };
    document.addEventListener('keydown', onKey);
    document.body.classList.add('is-locked');
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.classList.remove('is-locked');
    };
  }, [filtersOpen]);

  const facetCounts = useMemo(() => {
    const all = ProductDB.list('All');
    const counts = { All: all.length };
    categories.forEach((cat) => {
      counts[cat] = all.filter((p) => p.category === cat).length;
    });
    return counts;
  }, [categories]);

  const chipCategories = useMemo(
    () => categories.filter((cat) => facetCounts[cat] > 0),
    [categories, facetCounts],
  );

  const brands = useMemo(() => ProductDB.brands(category), [category]);

  const brandCounts = useMemo(() => {
    const pool = ProductDB.list(category);
    const counts = { All: pool.length };
    brands.forEach((name) => {
      counts[name] = pool.filter((p) => p.brand === name).length;
    });
    return counts;
  }, [brands, category]);

  // Drop brand if it isn't sold in the active category (e.g. NVIDIA on Keyboard).
  useEffect(() => {
    if (brand !== 'All' && !brands.includes(brand)) setBrand('All');
  }, [brand, brands]);

  const { min: effectiveMin, max: effectiveMax } = useMemo(
    () => normalizePriceRange(priceMin, priceMax, priceBounds),
    [priceMin, priceMax, priceBounds],
  );

  const items = useMemo(() => {
    const list = ProductDB.list(category).filter((p) => {
      if (brand !== 'All' && p.brand !== brand) return false;
      if (!matchesQuery(p, deferredSearch)) return false;
      if (availability === 'in-stock' && p.stock <= 0) return false;
      if (availability === 'out' && p.stock > 0) return false;
      if (p.price < effectiveMin || p.price > effectiveMax) return false;
      return true;
    });
    return sortProducts(list, sort);
  }, [category, brand, deferredSearch, availability, effectiveMin, effectiveMax, sort]);

  const activeFilters = useMemo(() => {
    const chips = [];
    if (category !== 'All') chips.push({ key: 'category', label: category });
    if (brand !== 'All') chips.push({ key: 'brand', label: brand });
    if (deferredSearch) chips.push({ key: 'search', label: `“${search.trim()}”` });
    if (availability === 'in-stock') chips.push({ key: 'availability', label: 'In stock' });
    if (availability === 'out') chips.push({ key: 'availability', label: 'Out of stock' });
    if (effectiveMin > priceBounds.min || effectiveMax < priceBounds.max) {
      chips.push({ key: 'price', label: `${formatPrice(effectiveMin)}–${formatPrice(effectiveMax)}` });
    }
    return chips;
  }, [category, brand, deferredSearch, search, availability, effectiveMin, effectiveMax, priceBounds]);

  const clearFilters = () => {
    setSearch('');
    setCategory('All');
    setBrand('All');
    setAvailability('all');
    setSort('featured');
    setPriceMin(String(priceBounds.min));
    setPriceMax(String(priceBounds.max));
  };

  const removeChip = (key) => {
    if (key === 'category') setCategory('All');
    if (key === 'brand') setBrand('All');
    if (key === 'search') setSearch('');
    if (key === 'availability') setAvailability('all');
    if (key === 'price') {
      setPriceMin(String(priceBounds.min));
      setPriceMax(String(priceBounds.max));
    }
  };

  const onPriceBlur = () => {
    const next = normalizePriceRange(priceMin, priceMax, priceBounds);
    setPriceMin(String(next.min));
    setPriceMax(String(next.max));
  };

  const goToProduct = (id) => {
    saveShopFilters({
      search,
      category,
      brand,
      availability,
      sort,
      priceMin: Number(priceMin),
      priceMax: Number(priceMax),
      scrollY: window.scrollY,
    });
    onOpenProduct?.(id);
  };

  const handleAdd = (product, e) => {
    e?.stopPropagation?.();
    e?.preventDefault?.();
    if (product.stock === 0) return;
    if (CartState.qtyOf(product.id) >= product.stock) return;
    CartState.add(product.id, 1);
    setAddedId(product.id);
    window.setTimeout(() => setAddedId((id) => (id === product.id ? null : id)), 900);
  };

  const filterProps = {
    search,
    setSearch,
    category,
    brand,
    setBrand,
    availability,
    setAvailability,
    priceMin,
    setPriceMin,
    priceMax,
    setPriceMax,
    onPriceBlur,
    brands,
    brandCounts,
    activeFilters,
    clearFilters,
    removeChip,
    itemsCount: items.length,
  };

  return (
    <main className="shop" aria-labelledby="shop-title">
      <header className="shop__top">
        <div className="shop__top-copy">
          <nav className="shop__breadcrumb" aria-label="Breadcrumb">
            <span>Home</span>
            <span aria-hidden="true">/</span>
            <span>Shop</span>
            {category !== 'All' && (
              <>
                <span aria-hidden="true">/</span>
                <span>{category}</span>
              </>
            )}
          </nav>
          <h1 className="shop__title" id="shop-title">
            {category === 'All' ? 'Shop' : category}
          </h1>
          <p className="shop__count shop__count--top" aria-live="polite">
            <strong>{items.length}</strong>
            {' '}
            {items.length === 1 ? 'product' : 'products'}
            {deferredSearch ? ` · “${search.trim()}”` : ''}
          </p>
        </div>
        <div className="shop__top-actions">
          <button
            type="button"
            className="shop-filters-btn"
            onClick={() => setFiltersOpen(true)}
            aria-expanded={filtersOpen}
          >
            Filters
            {activeFilters.length > 0 && (
              <span className="shop-filters-btn__badge">{activeFilters.length}</span>
            )}
          </button>
          <label className="shop-sort shop-sort--top">
            <span className="sr-only">Sort by</span>
            <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort products">
              {SORT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
          </label>
        </div>
      </header>

      <div className="shop-cat-strip" aria-label="Shop by category">
        <button
          type="button"
          className={`shop-cat-chip ${category === 'All' ? 'shop-cat-chip--active' : ''}`}
          onClick={() => setCategory('All')}
        >
          All
        </button>
        {chipCategories.map((cat) => (
          <button
            key={cat}
            type="button"
            className={`shop-cat-chip ${category === cat ? 'shop-cat-chip--active' : ''}`}
            onClick={() => setCategory(cat)}
          >
            {cat}
            <span>{facetCounts[cat]}</span>
          </button>
        ))}
      </div>

      <div className="shop__layout">
        <aside className="shop__sidebar shop__sidebar--desktop" aria-label="Catalog filters">
          <FiltersPanel {...filterProps} showMobileChrome={false} />
        </aside>

        {filtersOpen && (
          <div className="shop-sheet" role="dialog" aria-modal="true" aria-label="Filters">
            <div className="shop-sheet__scrim" onClick={() => setFiltersOpen(false)} />
            <div className="shop-sheet__panel">
              <FiltersPanel
                {...filterProps}
                showMobileChrome
                onCloseMobile={() => setFiltersOpen(false)}
              />
            </div>
          </div>
        )}

        <section className="shop__results">
          <div className="shop__toolbar shop__toolbar--desktop">
            <p className="shop__count">
              Showing <strong>{items.length}</strong>
              {' '}
              {items.length === 1 ? 'result' : 'results'}
              {category !== 'All' ? ` in ${category}` : ''}
            </p>
            <label className="shop-sort">
              <span>Sort by</span>
              <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort products desktop">
                {SORT_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
            </label>
          </div>

          {activeFilters.length > 0 && (
            <div className="shop-chips shop-chips--results">
              {activeFilters.map((chip) => (
                <button
                  key={`top-${chip.key}-${chip.label}`}
                  type="button"
                  className="shop-chip"
                  onClick={() => removeChip(chip.key)}
                  aria-label={`Remove filter ${chip.label}`}
                >
                  {chip.label} <span aria-hidden="true">×</span>
                </button>
              ))}
              <button type="button" className="shop-clear" onClick={clearFilters}>Clear all</button>
            </div>
          )}

          {items.length > 0 ? (
            <div className="product-grid product-grid--shop">
              {items.map((p, index) => (
                <article
                  key={p.id}
                  className={`product-card product-card--shop product-card--dense ${addedId === p.id ? 'product-card--added' : ''}`}
                  style={{ '--card-i': index }}
                  tabIndex={0}
                  role="link"
                  aria-label={`View ${p.title}`}
                  onClick={() => goToProduct(p.id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      goToProduct(p.id);
                    }
                  }}
                >
                  <div className="product-card__image-wrap">
                    <img className="product-card__image" src={p.imageUrl} alt="" loading="lazy" />
                    <span className="product-card__category">{p.category}</span>
                    {p.stock > 0 && p.stock <= 10 && (
                      <span className="product-card__badge product-card__badge--low">Low stock</span>
                    )}
                    {p.stock === 0 && (
                      <span className="product-card__badge product-card__badge--out">Sold out</span>
                    )}
                    <div className="product-card__shine" aria-hidden="true" />
                  </div>
                  <div className="product-card__body">
                    <h3 className="product-card__title">{p.title}</h3>
                    <div className="product-card__footer">
                      <p className="product-card__price">{formatPrice(p.price)} <span>USD</span></p>
                      <button
                        className="btn--add"
                        type="button"
                        disabled={p.stock === 0}
                        onClick={(e) => handleAdd(p, e)}
                      >
                        {p.stock === 0 ? 'Sold out' : addedId === p.id ? 'Added' : 'Add'}
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="shop-empty">
              <p className="catalog__empty">No products match these filters.</p>
              <button type="button" className="btn btn--ghost" onClick={clearFilters}>Reset filters</button>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
