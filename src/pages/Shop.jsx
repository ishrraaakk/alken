import { useDeferredValue, useEffect, useId, useMemo, useState } from 'react';
import { ProductDB } from '../lib/database';
import { CartState } from '../lib/cart';
import { loadShopFilters, saveShopFilters } from '../lib/shop-filters';

const SORT_OPTIONS = [
  { value: 'featured', label: 'Featured' },
  { value: 'price-asc', label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
  { value: 'name-asc', label: 'Name: A–Z' },
  { value: 'stock-desc', label: 'Stock: High to Low' },
];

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

function FiltersPanel({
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
  itemsCount,
  showMobileChrome,
  onCloseMobile,
}) {
  const searchId = useId();
  const brandLabelId = useId();

  return (
    <div className="shop__sidebar-inner">
      {showMobileChrome && (
        <div className="shop-filter shop-filter--mobile-head">
          <p className="shop-filter__label">Filters</p>
          <button type="button" className="shop-sheet__close" onClick={onCloseMobile} aria-label="Close filters">
            ×
          </button>
        </div>
      )}

      <div className="shop-filter">
        <label className="shop-filter__label" htmlFor={searchId}>Search</label>
        <div className="shop-search">
          <input
            id={searchId}
            type="search"
            placeholder="Search title, SKU, brand…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search products"
          />
          {search && (
            <button type="button" className="shop-search__clear" onClick={() => setSearch('')} aria-label="Clear search">
              ×
            </button>
          )}
        </div>
      </div>

      <div className="shop-filter">
        <p className="shop-filter__label" id={brandLabelId}>
          Brand{category && category !== 'All' ? ` · ${category}` : ''}
        </p>
        <div className="shop-facets" role="listbox" aria-labelledby={brandLabelId}>
          <button
            type="button"
            role="option"
            aria-selected={brand === 'All'}
            className={`shop-facet ${brand === 'All' ? 'shop-facet--active' : ''}`}
            onClick={() => setBrand('All')}
          >
            <span>All brands</span>
            <span className="shop-facet__count">{brandCounts.All}</span>
          </button>
          {brands.map((name) => (
            <button
              key={name}
              type="button"
              role="option"
              aria-selected={brand === name}
              className={`shop-facet ${brand === name ? 'shop-facet--active' : ''}`}
              onClick={() => setBrand(name)}
            >
              <span>{name}</span>
              <span className="shop-facet__count">{brandCounts[name] || 0}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="shop-filter">
        <p className="shop-filter__label">Availability</p>
        <div className="shop-radio-group" role="radiogroup" aria-label="Availability">
          {[
            { value: 'all', label: 'Any' },
            { value: 'in-stock', label: 'In stock' },
            { value: 'out', label: 'Out of stock' },
          ].map((opt) => (
            <label key={opt.value} className={`shop-radio ${availability === opt.value ? 'shop-radio--active' : ''}`}>
              <input
                type="radio"
                name={`availability-${searchId}`}
                value={opt.value}
                checked={availability === opt.value}
                onChange={() => setAvailability(opt.value)}
              />
              {opt.label}
            </label>
          ))}
        </div>
      </div>

      <div className="shop-filter">
        <p className="shop-filter__label">Price range (USD)</p>
        <div className="shop-price">
          <label className="shop-price__field">
            <span>Min</span>
            <input
              type="number"
              min={0}
              inputMode="numeric"
              value={priceMin}
              onChange={(e) => setPriceMin(e.target.value)}
              onBlur={onPriceBlur}
              aria-label="Minimum price"
            />
          </label>
          <span className="shop-price__sep" aria-hidden="true">–</span>
          <label className="shop-price__field">
            <span>Max</span>
            <input
              type="number"
              min={0}
              inputMode="numeric"
              value={priceMax}
              onChange={(e) => setPriceMax(e.target.value)}
              onBlur={onPriceBlur}
              aria-label="Maximum price"
            />
          </label>
        </div>
      </div>

      {activeFilters.length > 0 && (
        <div className="shop-filter">
          <div className="shop-filter__row">
            <p className="shop-filter__label">Active filters</p>
            <button type="button" className="shop-clear" onClick={clearFilters}>Clear all</button>
          </div>
          <div className="shop-chips">
            {activeFilters.map((chip) => (
              <button
                key={chip.key + chip.label}
                type="button"
                className="shop-chip"
                onClick={() => removeChip(chip.key)}
                aria-label={`Remove filter ${chip.label}`}
              >
                {chip.label} <span aria-hidden="true">×</span>
              </button>
            ))}
          </div>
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
