import { useState, useEffect, useMemo } from 'react';
import { ProductDB } from '../lib/database';
import { CartState } from '../lib/cart';
import { WishlistState } from '../wishlist';
import FilterSidebar, { DEFAULT_PRICE_RANGE } from '../components/FilterSidebar';
import GlideSelect from '../components/GlideSelect';
import AnimatedIcon from '../components/AnimatedIcon';
import { formatPrice } from '../lib/format';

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

  const filtersActive =
    category !== 'All' || inStockOnly || selectedBrands.length > 0
    || priceRange.min > 0 || priceRange.max < maxPrice;

  const glideToolbar =
    '[&_.glide-select]:[--gs-chip:40px] [&_.glide-select]:[--gs-row:40px] [&_.glide-select]:[--gs-font:0.875rem] [&_.glide-select__menu]:z-[60]';

  return (
    <main className="box-border block min-h-[calc(100dvh-92px)] w-full bg-transparent text-charcoal" aria-labelledby="shop-title">
      <div className="box-border grid min-h-[calc(100dvh-92px)] w-full grid-cols-1 items-start gap-0 max-lg:min-h-0 lg:grid-cols-[300px_minmax(0,1fr)] max-xl:lg:grid-cols-[270px_minmax(0,1fr)]">
        <div className="hidden min-w-0 self-stretch border-r border-divider bg-surface/90 lg:block">
          <FilterSidebar {...sidebarProps} />
        </div>

        {mobileFilterOpen && (
          <FilterSidebar
            {...sidebarProps}
            isOpen
            onClose={() => setMobileFilterOpen(false)}
          />
        )}

        <div className="box-border flex w-full min-w-0 flex-col gap-[1.15rem] px-[clamp(1.25rem,2.5vw,2.5rem)] pt-6 pb-16 max-lg:px-[clamp(1.25rem,4vw,3.5rem)] max-lg:pt-5 max-lg:pb-14 max-sm:px-4 max-sm:pb-12 max-sm:pt-4">
          <div className="box-border flex flex-wrap items-center justify-between gap-4 rounded-md border border-divider bg-surface/90 px-[1.15rem] py-3.5 max-sm:px-3.5 max-sm:py-3">
            <div className="flex min-w-0 items-center gap-3.5">
              <button
                type="button"
                className="hidden max-lg:inline-flex cursor-pointer items-center gap-2 rounded-sm border border-divider-strong bg-porcelain-soft px-3.5 py-2 text-sm font-semibold text-charcoal hover:border-accent"
                onClick={() => setMobileFilterOpen(true)}
                aria-label="Open filter menu"
              >
                <AnimatedIcon name="filter" size={18} />
                <span>Filters</span>
                {filtersActive && <span className="h-2 w-2 shrink-0 rounded-full bg-accent" />}
              </button>
              <span className="text-sm text-charcoal-soft">
                {items.length === 0 ? (
                  <>No products found</>
                ) : (
                  <>
                    Showing <strong className="font-bold text-charcoal">{rangeStart}–{rangeEnd}</strong> of{' '}
                    <strong className="font-bold text-charcoal">{items.length}</strong>
                  </>
                )}
              </span>
            </div>

            <div className={`ml-auto flex flex-wrap items-center gap-4 ${glideToolbar}`}>
              <div className={`flex min-w-0 items-center gap-2.5 [&_.glide-select]:w-24`}>
                <span className="whitespace-nowrap text-xs font-semibold uppercase tracking-[0.08em] text-charcoal-mute" id="page-size-label">
                  Per page:
                </span>
                <GlideSelect
                  options={PAGE_SIZE_SELECT_OPTIONS}
                  value={String(pageSize)}
                  onChange={(val) => setPageSize(Number(val))}
                  ariaLabel="Products per page"
                  placeholder="Per page"
                />
              </div>
              <div className={`flex min-w-0 flex-1 items-center gap-2.5 [&_.glide-select]:w-[min(220px,42vw)]`}>
                <span className="whitespace-nowrap text-xs font-semibold uppercase tracking-[0.08em] text-charcoal-mute" id="sort-label">
                  Sort by:
                </span>
                <GlideSelect
                  options={SORT_OPTIONS}
                  value={sortBy}
                  onChange={(val) => setSortBy(val)}
                  ariaLabel="Sort products"
                  placeholder="Sort by"
                />
              </div>
            </div>
          </div>

          {(filtersActive || search) && (
            <div className="flex flex-wrap items-center gap-2 px-0 pt-0.5 pb-1" aria-label="Active filters">
              {category !== 'All' && (
                <span className="inline-flex items-center gap-2 rounded-full border border-accent/55 bg-surface px-2.5 py-1.5 text-[0.8125rem] font-medium text-charcoal">
                  Category: {category}
                  <button
                    type="button"
                    className="flex cursor-pointer items-center border-none bg-transparent p-0 text-base leading-none text-charcoal-mute hover:text-error-text"
                    onClick={() => setCategory('All')}
                    aria-label={`Remove category filter ${category}`}
                  >
                    ×
                  </button>
                </span>
              )}
              {selectedBrands.map((brand) => (
                <span key={brand} className="inline-flex items-center gap-2 rounded-full border border-accent/55 bg-surface px-2.5 py-1.5 text-[0.8125rem] font-medium text-charcoal">
                  Brand: {brand}
                  <button
                    type="button"
                    className="flex cursor-pointer items-center border-none bg-transparent p-0 text-base leading-none text-charcoal-mute hover:text-error-text"
                    onClick={() => setSelectedBrands((prev) => prev.filter((b) => b !== brand))}
                    aria-label={`Remove brand filter ${brand}`}
                  >
                    ×
                  </button>
                </span>
              ))}
              {(priceRange.min > 0 || priceRange.max < maxPrice) && (
                <span className="inline-flex items-center gap-2 rounded-full border border-accent/55 bg-surface px-2.5 py-1.5 text-[0.8125rem] font-medium text-charcoal">
                  Price: {formatPrice(priceRange.min)} - {formatPrice(priceRange.max)}
                  <button
                    type="button"
                    className="flex cursor-pointer items-center border-none bg-transparent p-0 text-base leading-none text-charcoal-mute hover:text-error-text"
                    onClick={() => setPriceRange(DEFAULT_PRICE_RANGE)}
                    aria-label="Reset price filter"
                  >
                    ×
                  </button>
                </span>
              )}
              {inStockOnly && (
                <span className="inline-flex items-center gap-2 rounded-full border border-accent/55 bg-surface px-2.5 py-1.5 text-[0.8125rem] font-medium text-charcoal">
                  In Stock Only
                  <button
                    type="button"
                    className="flex cursor-pointer items-center border-none bg-transparent p-0 text-base leading-none text-charcoal-mute hover:text-error-text"
                    onClick={() => setInStockOnly(false)}
                    aria-label="Remove stock filter"
                  >
                    ×
                  </button>
                </span>
              )}
              {search && (
                <span className="inline-flex items-center gap-2 rounded-full border border-accent/55 bg-surface px-2.5 py-1.5 text-[0.8125rem] font-medium text-charcoal">
                  Search: &ldquo;{search}&rdquo;
                  <button
                    type="button"
                    className="flex cursor-pointer items-center border-none bg-transparent p-0 text-base leading-none text-charcoal-mute hover:text-error-text"
                    onClick={() => setSearch('')}
                    aria-label="Clear search filter"
                  >
                    ×
                  </button>
                </span>
              )}
              <button
                type="button"
                className="cursor-pointer border-none bg-transparent px-2 py-1.5 text-[0.8125rem] font-semibold text-accent underline underline-offset-2 hover:text-accent-hover"
                onClick={clearFilters}
              >
                Clear All
              </button>
            </div>
          )}

          <div className="box-border grid w-full grid-cols-1 gap-4 min-[641px]:max-[1024px]:grid-cols-2 min-[1025px]:grid-cols-3 min-[1440px]:grid-cols-4 min-[1025px]:gap-5">
            {pageItems.map((p) => {
              const isWishlisted = wishlist.includes(p.id);
              const brandName = productBrand(p);
              return (
                <article
                  key={p.id}
                  className="group relative box-border flex min-w-0 cursor-pointer flex-col overflow-hidden rounded-md border border-divider bg-surface transition-[border-color,transform,box-shadow] duration-[180ms] ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 hover:border-divider-strong hover:shadow-[0_12px_28px_rgba(0,0,0,0.28)]"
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
                  <div className="relative flex aspect-[4/3] w-full items-center justify-center overflow-hidden bg-porcelain-soft p-[1.15rem]">
                    <span className="absolute top-3 left-3 z-[2] rounded-full border border-divider bg-porcelain/85 px-2.5 py-1 text-[0.68rem] font-semibold uppercase tracking-[0.12em] text-accent">
                      {p.category}
                    </span>
                    <button
                      type="button"
                      className={`absolute top-2.5 right-2.5 z-[2] flex h-[34px] w-[34px] cursor-pointer items-center justify-center border-none bg-transparent transition-[color,transform] duration-[180ms] ease-in-out hover:scale-110 ${
                        isWishlisted ? 'text-error' : 'text-charcoal'
                      } [filter:drop-shadow(0_1px_2px_rgba(0,0,0,0.5))]`}
                      onClick={(e) => toggleWishlist(p.id, e)}
                      aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
                    >
                      <AnimatedIcon
                        name="heart"
                        size={18}
                        color={isWishlisted ? '#EF4444' : '#F5F2F7'}
                      />
                    </button>
                    <img
                      className="h-full w-full object-contain transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
                      src={p.imageUrl}
                      alt={p.title}
                      loading="lazy"
                    />
                  </div>

                  <div className="box-border flex min-w-0 flex-1 flex-col gap-2 px-[1.1rem] pt-[1.05rem] pb-[1.15rem]">
                    <div className="flex items-center justify-between gap-3 text-[0.72rem]">
                      <span className="min-w-0 truncate font-semibold uppercase tracking-[0.08em] text-charcoal-mute">
                        {brandName}
                      </span>
                      <span
                        className={`shrink-0 font-medium tracking-[0.04em] ${
                          p.stock === 0 ? 'font-semibold text-error-text' : 'text-ok-text'
                        }`}
                      >
                        {p.stock === 0 ? 'Out of Stock' : `In stock · ${p.stock}`}
                      </span>
                    </div>

                    <h3 className="m-0 line-clamp-2 text-[0.98rem] font-semibold leading-[1.35] text-charcoal" title={p.title}>
                      {p.title}
                    </h3>
                    <p className="m-0 line-clamp-2 text-sm leading-normal text-charcoal-soft">{p.description}</p>

                    <div className="mt-auto flex items-center justify-between gap-3 border-t border-divider pt-3.5 max-sm:flex-wrap">
                      <div className="flex min-w-0 items-baseline gap-1">
                        <span className="text-[1.1rem] font-bold text-charcoal">{formatPrice(p.price)}</span>
                        <span className="text-[0.72rem] font-medium text-charcoal-mute">BDT</span>
                      </div>
                      <button
                        type="button"
                        className="shrink-0 cursor-pointer rounded-sm border-none bg-accent px-3.5 py-2 text-[0.72rem] font-bold uppercase tracking-[0.06em] text-porcelain transition-[background,color,transform] duration-[180ms] hover:bg-accent-hover hover:text-white disabled:cursor-not-allowed disabled:border disabled:border-divider disabled:bg-surface disabled:text-charcoal-mute max-sm:w-full"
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
            <div className="flex flex-col items-center justify-center gap-3.5 rounded-md border border-divider bg-surface/90 px-8 py-16 text-center">
              <div className="mb-1 text-charcoal-mute">
                <AnimatedIcon name="emptySearch" size={56} />
              </div>
              <h3 className="m-0 text-2xl font-bold text-charcoal">No products found</h3>
              <p className="m-0 mb-3 max-w-[40ch] text-charcoal-soft">
                Try adjusting your filters, clearing search criteria, or selecting another category.
              </p>
              <button type="button" className="btn btn--primary" onClick={clearFilters}>
                Reset All Filters
              </button>
            </div>
          )}

          {items.length > 0 && (
            <nav
              className="mt-2 flex flex-wrap items-center justify-between gap-4 border-t border-divider pt-3.5 max-sm:justify-center"
              aria-label="Catalog pagination"
            >
              <button
                type="button"
                className="min-h-[38px] cursor-pointer appearance-none rounded-sm border border-divider-strong bg-surface/90 px-3.5 text-[0.82rem] font-semibold text-charcoal-soft transition-colors hover:border-accent hover:text-charcoal disabled:cursor-not-allowed disabled:opacity-40 max-sm:flex-1"
                disabled={page <= 1}
                onClick={() => goToPage(page - 1)}
              >
                Previous
              </button>

              <div className="flex flex-1 flex-wrap items-center justify-center gap-1.5" role="list">
                {pageList.map((entry, idx) => (
                  entry === '…' ? (
                    <span
                      key={`ellipsis-${idx}`}
                      className="select-none px-1 text-charcoal-mute"
                      aria-hidden="true"
                    >
                      …
                    </span>
                  ) : (
                    <button
                      key={entry}
                      type="button"
                      role="listitem"
                      className={`min-h-[38px] min-w-[38px] cursor-pointer appearance-none rounded-sm border px-2 text-[0.82rem] font-semibold transition-colors hover:border-accent hover:text-charcoal ${
                        page === entry
                          ? 'border-accent/55 bg-accent/20 text-charcoal'
                          : 'border-divider-strong bg-surface/90 text-charcoal-soft'
                      }`}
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
                className="min-h-[38px] cursor-pointer appearance-none rounded-sm border border-divider-strong bg-surface/90 px-3.5 text-[0.82rem] font-semibold text-charcoal-soft transition-colors hover:border-accent hover:text-charcoal disabled:cursor-not-allowed disabled:opacity-40 max-sm:flex-1"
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