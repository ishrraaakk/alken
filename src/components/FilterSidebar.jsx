import { useState, useMemo, useEffect, useId } from 'react';
import { ProductDB } from '../lib/database';
import BranchedMenu from './BranchedMenu';
import {
  CursorPointer01Icon,
  Download04Icon,
  Layers01Icon,
  Notification03Icon,
  PaintBoardIcon,
  Rocket01Icon,
  Settings02Icon,
  TextFontIcon,
} from '@hugeicons/core-free-icons';
import './FilterSidebar.css';
import './BranchedMenu.css';

export const DEFAULT_PRICE_RANGE = { min: 0, max: 5000 };

const DEFAULT_OPEN = {
  category: true,
  brands: true,
  availability: true,
  price: true,
};

function CollapsibleSection({ id, title, open, onToggle, badge, children, contentClassName = '' }) {
  const panelId = `${id}-panel`;
  return (
    <section className={`filter-section ${open ? 'is-open' : 'is-collapsed'}`}>
      <button
        type="button"
        className="filter-section__toggle"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={onToggle}
      >
        <span className="filter-section__toggle-label">{title}</span>
        {badge ? <span className="filter-section__badge">{badge}</span> : null}
        <span className="filter-section__chevron" aria-hidden="true" />
      </button>
      <div
        id={panelId}
        className={`filter-section__content ${contentClassName}`.trim()}
        hidden={!open}
      >
        {children}
      </div>
    </section>
  );
}

export default function FilterSidebar({
  category,
  setCategory,
  priceRange,
  setPriceRange,
  inStockOnly,
  setInStockOnly,
  selectedBrands = [],
  setSelectedBrands,
  brands = [],
  onClear,
  itemCount,
  maxPrice = 5000,
  isOpen = false,
  onClose = () => {},
}) {
  const uid = useId();
  const [openSections, setOpenSections] = useState(DEFAULT_OPEN);

  const allProducts = useMemo(() => ProductDB.list('All'), []);
  const stockCount = useMemo(() => allProducts.filter((p) => p.stock > 0).length, [allProducts]);

  const hasActiveFilters =
    category !== 'All' ||
    priceRange.min > 0 ||
    priceRange.max < maxPrice ||
    inStockOnly ||
    selectedBrands.length > 0;

  const menuItems = useMemo(() => {
    const withCount = (value, label, icon) => {
      const count = ProductDB.count(value);
      if (count <= 0) return null;
      return { value, label: `${label} (${count})`, icon };
    };

    const pcComponents = [
      withCount('CPU', 'CPU', Rocket01Icon),
      withCount('GPU', 'GPU', PaintBoardIcon),
      withCount('Motherboard', 'Motherboard', Settings02Icon),
      withCount('RAM', 'RAM', Settings02Icon),
      withCount('Storage', 'Storage', Download04Icon),
      withCount('Cooling', 'Cooling', Notification03Icon),
      withCount('Case', 'Case', Layers01Icon),
      withCount('Power Supply', 'Power Supply', Settings02Icon),
    ].filter(Boolean);

    const systems = [
      withCount('Laptop', 'Laptop', Download04Icon),
      withCount('PC', 'Pre-built PC', Rocket01Icon),
    ].filter(Boolean);

    const peripherals = [
      withCount('Keyboard', 'Keyboard', CursorPointer01Icon),
      withCount('Mouse', 'Mouse', TextFontIcon),
      withCount('Monitor', 'Monitor', Layers01Icon),
      withCount('Keyboard Switches', 'Keyboard Switches', Settings02Icon),
      withCount('Mouse Switches', 'Mouse Switches', Notification03Icon),
      withCount('Keycaps', 'Keycaps', TextFontIcon),
      withCount('Mouse Skates', 'Mouse Skates', Layers01Icon),
      withCount('Mouse Grip', 'Mouse Grip', PaintBoardIcon),
    ].filter(Boolean);

    return [
      { value: 'All', label: `All Products (${ProductDB.count('All')})` },
      ...(pcComponents.length ? [{ label: 'PC Components', children: pcComponents }] : []),
      ...(systems.length ? [{ label: 'Laptops & PCs', children: systems }] : []),
      ...(peripherals.length ? [{ label: 'Peripherals', children: peripherals }] : []),
    ];
  }, [allProducts]);

  const defaultOpenIndex = useMemo(() => {
    if (category === 'All') return -1;
    const idx = menuItems.findIndex((item) => item.children?.some((kid) => kid.value === category));
    return idx >= 0 ? idx : 0;
  }, [category, menuItems]);

  const toggleSection = (key) => {
    setOpenSections((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const toggleBrand = (brand) => {
    if (!setSelectedBrands) return;
    setSelectedBrands((prev) =>
      prev.includes(brand) ? prev.filter((b) => b !== brand) : [...prev, brand],
    );
  };

  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget) onClose();
  };

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
      return () => window.removeEventListener('keydown', handleKeyDown);
    }
  }, [isOpen, onClose]);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      return () => { document.body.style.overflow = ''; };
    }
  }, [isOpen]);

  const renderFilterBody = (idPrefix) => (
    <>
      <CollapsibleSection
        id={`${idPrefix}-category`}
        title="Category"
        open={openSections.category}
        onToggle={() => toggleSection('category')}
        badge={category !== 'All' ? category : null}
      >
        <BranchedMenu
          items={menuItems}
          defaultOpen={defaultOpenIndex}
          defaultActive={category}
          onSelect={(val) => {
            setCategory(val);
            if (isOpen) onClose();
          }}
          color="#F5F2F7"
          accentColor="#1BBBC5"
          lineColor="#342D3B"
          width={240}
          rowHeight={36}
          indent={36}
          trunk={12}
          radius={8}
          fontSize={13}
        />
      </CollapsibleSection>

      {brands.length > 0 && (
        <CollapsibleSection
          id={`${idPrefix}-brands`}
          title="Brands"
          open={openSections.brands}
          onToggle={() => toggleSection('brands')}
          badge={selectedBrands.length ? String(selectedBrands.length) : null}
          contentClassName="filter-section__content--scroll"
        >
          {brands.map((brand) => {
            const isChecked = selectedBrands.includes(brand);
            return (
              <label key={brand} className="filter-checkbox">
                <input
                  type="checkbox"
                  checked={isChecked}
                  onChange={() => toggleBrand(brand)}
                  aria-label={`Filter by brand ${brand}`}
                />
                <span className="filter-checkbox__box" aria-hidden="true">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                </span>
                <span className="filter-checkbox__label">{brand}</span>
              </label>
            );
          })}
        </CollapsibleSection>
      )}

      <CollapsibleSection
        id={`${idPrefix}-availability`}
        title="Availability"
        open={openSections.availability}
        onToggle={() => toggleSection('availability')}
        badge={inStockOnly ? 'In stock' : null}
      >
        <label className="filter-checkbox">
          <input
            type="checkbox"
            checked={inStockOnly}
            onChange={(e) => setInStockOnly(e.target.checked)}
            aria-label="In stock only"
          />
          <span className="filter-checkbox__box" aria-hidden="true">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="20 6 9 17 4 12" />
            </svg>
          </span>
          <span className="filter-checkbox__label">In stock only</span>
          <span className="filter-checkbox__count">({stockCount})</span>
        </label>
      </CollapsibleSection>

      <CollapsibleSection
        id={`${idPrefix}-price`}
        title="Price Range"
        open={openSections.price}
        onToggle={() => toggleSection('price')}
        badge={`$${priceRange.min.toLocaleString()}–$${priceRange.max.toLocaleString()}`}
      >
        <div className="price-range">
          <div className="price-range__inputs">
            <label className="price-range__input-wrap">
              <span className="price-range__input-label">Min ($)</span>
              <input
                type="number"
                className="price-range__input"
                min={0}
                max={priceRange.max}
                step={10}
                value={priceRange.min}
                onChange={(e) => setPriceRange({
                  ...priceRange,
                  min: Math.min(parseInt(e.target.value) || 0, priceRange.max),
                })}
                aria-label="Minimum price"
              />
            </label>
            <label className="price-range__input-wrap">
              <span className="price-range__input-label">Max ($)</span>
              <input
                type="number"
                className="price-range__input"
                min={priceRange.min}
                max={maxPrice}
                step={10}
                value={priceRange.max}
                onChange={(e) => setPriceRange({
                  ...priceRange,
                  max: Math.max(parseInt(e.target.value) || maxPrice, priceRange.min),
                })}
                aria-label="Maximum price"
              />
            </label>
          </div>
        </div>
      </CollapsibleSection>

      <div className="filter-sidebar__results">
        <span className="filter-sidebar__results-count">
          {itemCount} item{itemCount !== 1 ? 's' : ''} found
        </span>
      </div>
    </>
  );

  return (
    <>
      <aside className={`filter-sidebar ${isOpen ? 'is-open' : ''}`} aria-label="Product filters">
        <div className="filter-sidebar__header">
          <h3 className="filter-sidebar__title">Filters</h3>
          <div className="filter-sidebar__header-actions">
            {hasActiveFilters && (
              <button
                type="button"
                className="filter-sidebar__clear"
                onClick={onClear}
                aria-label="Clear all filters"
              >
                Clear all
              </button>
            )}
            {isOpen && (
              <button
                type="button"
                className="filter-sidebar__close"
                onClick={onClose}
                aria-label="Close filters"
              >
                ×
              </button>
            )}
          </div>
        </div>
        <div className="filter-sidebar__scroll">
          {renderFilterBody(`${uid}-desk`)}
        </div>
      </aside>

      <div
        className={`filter-drawer-overlay ${isOpen ? 'is-open' : ''}`}
        onClick={handleBackdropClick}
        role="dialog"
        aria-modal="true"
        aria-label="Product filters"
      >
        <div className={`filter-drawer-panel ${isOpen ? 'is-open' : ''}`} onClick={(e) => e.stopPropagation()}>
          <header className="filter-drawer-header">
            <h3 className="filter-drawer-title">Filters</h3>
            <button
              type="button"
              className="filter-drawer-close-btn"
              onClick={onClose}
              aria-label="Close filters"
            >
              ×
            </button>
          </header>
          <div className="filter-drawer-content">
            <aside className="filter-sidebar is-open filter-sidebar--drawer" aria-label="Product filters">
              <div className="filter-sidebar__scroll">
                {renderFilterBody(`${uid}-mobile`)}
              </div>
            </aside>
          </div>
        </div>
      </div>
    </>
  );
}
