import { useState, useMemo, useEffect } from 'react';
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
  TextFontIcon
} from '@hugeicons/core-free-icons';
import './FilterSidebar.css';
import './BranchedMenu.css';

export const DEFAULT_PRICE_RANGE = { min: 0, max: 5000 };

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
  onClose = () => {}
}) {
  const allProducts = useMemo(() => ProductDB.list('All'), []);
  const stockCount = useMemo(() => allProducts.filter(p => p.stock > 0).length, [allProducts]);

  const hasActiveFilters = category !== 'All' || priceRange.min > 0 || priceRange.max < maxPrice || inStockOnly || selectedBrands.length > 0;

  const menuItems = useMemo(() => [
    {
      value: 'All',
      label: `All Products (${ProductDB.count('All')})`
    },
    {
      label: 'Peripherals',
      children: [
        { value: 'Keyboard', label: `Keyboard (${ProductDB.count('Keyboard')})`, icon: CursorPointer01Icon },
        { value: 'Mouse', label: `Mouse (${ProductDB.count('Mouse')})`, icon: TextFontIcon },
        { value: 'Monitor', label: `Monitor (${ProductDB.count('Monitor')})`, icon: Layers01Icon }
      ]
    },
    {
      label: 'Hardware & Core',
      children: [
        { value: 'CPU', label: `CPU (${ProductDB.count('CPU')})`, icon: Rocket01Icon },
        { value: 'GPU', label: `GPU (${ProductDB.count('GPU')})`, icon: PaintBoardIcon },
        { value: 'RAM', label: `RAM (${ProductDB.count('RAM')})`, icon: Settings02Icon },
        { value: 'Storage', label: `Storage (${ProductDB.count('Storage')})`, icon: Download04Icon },
        { value: 'Motherboard', label: `Motherboard (${ProductDB.count('Motherboard')})`, icon: Settings02Icon },
        { value: 'Cooling', label: `Cooling (${ProductDB.count('Cooling')})`, icon: Notification03Icon },
        { value: 'Case', label: `Case (${ProductDB.count('Case')})`, icon: Layers01Icon },
        { value: 'Power Supply', label: `Power Supply (${ProductDB.count('Power Supply')})`, icon: Settings02Icon }
      ]
    },
    {
      label: 'Systems',
      children: [
        { value: 'PC', label: `Pre-built PC (${ProductDB.count('PC')})`, icon: Rocket01Icon },
        { value: 'Laptop', label: `Laptops (${ProductDB.count('Laptop')})`, icon: Download04Icon }
      ]
    },
    {
      label: 'Other',
      children: [
        { value: 'Accessories', label: `Accessories (${ProductDB.count('Accessories')})`, icon: PaintBoardIcon },
        { value: 'Home', label: `Home (${ProductDB.count('Home')})`, icon: Layers01Icon },
        { value: 'Tech', label: `Tech (${ProductDB.count('Tech')})`, icon: Settings02Icon }
      ]
    }
  ], [allProducts]);

  const defaultOpenIndex = useMemo(() => {
    if (category === 'All') return -1;
    const idx = menuItems.findIndex(item => item.children?.some(kid => kid.value === category));
    return idx >= 0 ? idx : 0;
  }, [category, menuItems]);

  const toggleBrand = (brand) => {
    if (!setSelectedBrands) return;
    setSelectedBrands(prev =>
      prev.includes(brand) ? prev.filter(b => b !== brand) : [...prev, brand]
    );
  };

  // Handle backdrop click to close
  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  // Handle escape key to close
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
      return () => window.removeEventListener('keydown', handleKeyDown);
    }
  }, [isOpen, onClose]);

  // Prevent body scroll when drawer is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      return () => { document.body.style.overflow = ''; };
    }
  }, [isOpen]);

  // Shared filter content component
  const FilterContent = () => (
    <>
      <div className="filter-sidebar__header">
        <h3 className="filter-sidebar__title">Filters</h3>
        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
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

      <div className="filter-sidebar__divider" aria-hidden="true" />

      {/* Category Section */}
      <section className="filter-section">
        <h4 className="filter-section__label">Category</h4>
        <div className="filter-section__content">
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
        </div>
      </section>

      <div className="filter-sidebar__divider" aria-hidden="true" />

      {/* Price Range Section */}
      <section className="filter-section">
        <h4 className="filter-section__label">
          Price Range
          <span className="filter-section__range-display">
            ${priceRange.min.toLocaleString()} — ${priceRange.max.toLocaleString()}
          </span>
        </h4>
        <div className="filter-section__content">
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
                  onChange={(e) => setPriceRange({ ...priceRange, min: Math.min(parseInt(e.target.value) || 0, priceRange.max) })}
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
                  onChange={(e) => setPriceRange({ ...priceRange, max: Math.max(parseInt(e.target.value) || maxPrice, priceRange.min) })}
                  aria-label="Maximum price"
                />
              </label>
            </div>
          </div>
        </div>
      </section>

      <div className="filter-sidebar__divider" aria-hidden="true" />

      {/* Brands Section */}
      {brands.length > 0 && (
        <>
          <section className="filter-section">
            <h4 className="filter-section__label">Brands</h4>
            <div className="filter-section__content" style={{ gap: '0.6rem' }}>
              {brands.map(brand => {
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
            </div>
          </section>
          <div className="filter-sidebar__divider" aria-hidden="true" />
        </>
      )}

      {/* Availability Section */}
      <section className="filter-section">
        <h4 className="filter-section__label">Availability</h4>
        <div className="filter-section__content">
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
        </div>
      </section>

      <div className="filter-sidebar__divider" aria-hidden="true" />

      {/* Results Summary */}
      <div className="filter-sidebar__results">
        <span className="filter-sidebar__results-count">{itemCount} item{itemCount !== 1 ? 's' : ''} found</span>
      </div>
    </>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className={`filter-sidebar ${isOpen ? 'is-open' : ''}`} aria-label="Product filters">
        <FilterContent />
      </aside>

      {/* Mobile Filter Drawer - always rendered, visibility controlled by CSS classes */}
      <div
        className={`filter-drawer-overlay ${isOpen ? 'is-open' : ''}`}
        onClick={handleBackdropClick}
        role="dialog"
        aria-modal="true"
        aria-label="Product filters"
      >
        <div className={`filter-drawer-panel ${isOpen ? 'is-open' : ''}`} onClick={(e) => e.stopPropagation()}>
          {/* Sticky header */}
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

          {/* Scrollable content */}
          <div className="filter-drawer-content">
            <aside className="filter-sidebar is-open" aria-label="Product filters">
              <FilterContent />
            </aside>
          </div>
        </div>
      </div>
    </>
  );
}