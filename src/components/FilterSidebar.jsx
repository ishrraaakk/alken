import { useState, useMemo, useEffect, useId } from 'react';
import { ProductDB } from '../lib/database';
import BranchedMenu from './BranchedMenu';
import AnimatedIcon from './AnimatedIcon';
import { formatPrice } from '../lib/format';
import './BranchedMenu.css';

const catIcon = (name) => <AnimatedIcon name={name} size={16} />;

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
    <section className="my-0 border-b border-divider py-2.5 last:border-b-0">
      <button
        type="button"
        className="flex w-full cursor-pointer appearance-none items-center gap-2 border-0 bg-transparent p-0 py-1.5 text-left font-[inherit] text-charcoal-mute hover:text-charcoal"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={onToggle}
      >
        <span className="text-xs font-bold uppercase tracking-[0.1em]">{title}</span>
        {badge ? (
          <span className="ml-auto max-w-[42%] truncate text-[0.72rem] font-semibold tracking-[0.02em] text-accent">
            {badge}
          </span>
        ) : null}
        <span
          className={`ml-0.5 h-[0.55rem] w-[0.55rem] shrink-0 border-r-2 border-b-2 border-current transition-transform duration-[220ms] ease-[cubic-bezier(0.23,1,0.32,1)] ${
            open ? '-rotate-[135deg] mt-0.5' : 'rotate-45'
          }`}
          aria-hidden="true"
        />
      </button>
      <div
        id={panelId}
        className={`grid transition-[grid-template-rows,opacity,transform] duration-[220ms] ease-[cubic-bezier(0.23,1,0.32,1)] ${
          open
            ? 'grid-rows-[1fr] translate-y-0 opacity-100'
            : 'grid-rows-[0fr] -translate-y-1 opacity-0'
        }`}
        role="region"
        aria-hidden={!open}
        inert={!open ? true : undefined}
      >
        <div className="min-h-0 overflow-hidden">
          <div className={`flex flex-col gap-2 pt-1.5 pb-2 ${contentClassName}`.trim()}>
            {children}
          </div>
        </div>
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
      withCount('CPU', 'CPU', catIcon('cpu')),
      withCount('GPU', 'GPU', catIcon('gpu')),
      withCount('Motherboard', 'Motherboard', catIcon('motherboard')),
      withCount('RAM', 'RAM', catIcon('ram')),
      withCount('Storage', 'Storage', catIcon('storage')),
      withCount('Cooling', 'Cooling', catIcon('cooling')),
      withCount('Case', 'Case', catIcon('case')),
      withCount('Power Supply', 'Power Supply', catIcon('psu')),
    ].filter(Boolean);

    const systems = [
      withCount('Laptop', 'Laptop', catIcon('laptop')),
      withCount('PC', 'Pre-built PC', catIcon('pc')),
    ].filter(Boolean);

    const peripherals = [
      withCount('Keyboard', 'Keyboard', catIcon('keyboard')),
      withCount('Mouse', 'Mouse', catIcon('mouse')),
      withCount('Monitor', 'Monitor', catIcon('monitor')),
      withCount('Keyboard Switches', 'Keyboard Switches', catIcon('switches')),
      withCount('Mouse Switches', 'Mouse Switches', catIcon('switches')),
      withCount('Keycaps', 'Keycaps', catIcon('keycaps')),
      withCount('Mouse Skates', 'Mouse Skates', catIcon('skates')),
      withCount('Mouse Grip', 'Mouse Grip', catIcon('grip')),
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

  const scrollAreaClass =
    'flex-1 min-h-0 overflow-y-auto overscroll-contain px-5 pb-8 pt-1.5 [scrollbar-width:thin]';

  const checkboxLabelClass =
    'group flex cursor-pointer items-center gap-3 rounded-sm px-3 py-2 transition-colors hover:bg-porcelain-soft min-[0px]:max-lg:min-h-11 lg:py-2';

  const checkboxBoxClass =
    'grid h-[18px] w-[18px] shrink-0 place-items-center overflow-hidden rounded border border-divider bg-porcelain transition-[background,border-color,box-shadow] duration-[180ms] group-has-[:checked]:border-accent group-has-[:checked]:bg-accent group-has-[:checked]:shadow-[0_0_8px_rgba(27,187,197,0.4)] group-has-[:focus-visible]:outline group-has-[:focus-visible]:outline-2 group-has-[:focus-visible]:outline-offset-2 group-has-[:focus-visible]:outline-charcoal group-hover:has-[:not(:checked)]:border-accent [&_.animated-icon]:scale-[0.7] [&_.animated-icon]:opacity-0 [&_.animated-icon]:transition-[opacity,transform] [&_.animated-icon]:duration-[220ms] group-has-[:checked]:[&_.animated-icon]:scale-100 group-has-[:checked]:[&_.animated-icon]:opacity-100';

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
          contentClassName="max-h-[220px] overflow-y-auto overscroll-contain pr-1.5 [scrollbar-width:thin]"
        >
          {brands.map((brand) => {
            const isChecked = selectedBrands.includes(brand);
            return (
              <label key={brand} className={checkboxLabelClass}>
                <input
                  type="checkbox"
                  className="pointer-events-none absolute h-0 w-0 opacity-0"
                  checked={isChecked}
                  onChange={() => toggleBrand(brand)}
                  aria-label={`Filter by brand ${brand}`}
                />
                <span className={checkboxBoxClass} aria-hidden="true">
                  <AnimatedIcon name="check" size={14} color="#120F17" />
                </span>
                <span className="flex-1 cursor-pointer text-sm text-charcoal-soft transition-colors group-has-[:checked]:text-charcoal">
                  {brand}
                </span>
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
        <label className={checkboxLabelClass}>
          <input
            type="checkbox"
            className="pointer-events-none absolute h-0 w-0 opacity-0"
            checked={inStockOnly}
            onChange={(e) => setInStockOnly(e.target.checked)}
            aria-label="In stock only"
          />
          <span className={checkboxBoxClass} aria-hidden="true">
            <AnimatedIcon name="check" size={14} color="#120F17" />
          </span>
          <span className="flex-1 cursor-pointer text-sm text-charcoal-soft transition-colors group-has-[:checked]:text-charcoal">
            In stock only
          </span>
          <span className="text-xs font-medium text-charcoal-mute">({stockCount})</span>
        </label>
      </CollapsibleSection>

      <CollapsibleSection
        id={`${idPrefix}-price`}
        title="Price Range"
        open={openSections.price}
        onToggle={() => toggleSection('price')}
        badge={`${formatPrice(priceRange.min)}–${formatPrice(priceRange.max)}`}
      >
        <div className="flex flex-col gap-3">
          <div className="flex gap-3 pt-1 max-lg:gap-2.5">
            <label className="flex flex-1 flex-col gap-1.5">
              <span className="text-xs font-semibold uppercase tracking-[0.08em] text-charcoal-mute">
                Min ($)
              </span>
              <input
                type="number"
                className="box-border h-10 w-full rounded-sm border border-divider-strong bg-porcelain px-3 font-[inherit] text-sm text-charcoal transition-colors placeholder:text-charcoal-mute focus:border-charcoal focus:outline-none max-lg:h-11"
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
            <label className="flex flex-1 flex-col gap-1.5">
              <span className="text-xs font-semibold uppercase tracking-[0.08em] text-charcoal-mute">
                Max ($)
              </span>
              <input
                type="number"
                className="box-border h-10 w-full rounded-sm border border-divider-strong bg-porcelain px-3 font-[inherit] text-sm text-charcoal transition-colors placeholder:text-charcoal-mute focus:border-charcoal focus:outline-none max-lg:h-11"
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

      <div className="mt-3 pt-3">
        <span className="block text-center text-sm font-semibold text-charcoal">
          {itemCount} item{itemCount !== 1 ? 's' : ''} found
        </span>
      </div>
    </>
  );

  const sidebarAsideClass =
    'sticky top-[92px] z-40 flex h-[calc(100dvh-92px)] max-h-[calc(100dvh-92px)] w-full shrink-0 flex-col overflow-hidden border-0 bg-transparent';

  return (
    <>
      {!isOpen && (
      <aside className={sidebarAsideClass} aria-label="Product filters">
        <div className="sticky top-0 z-[2] flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-divider bg-surface/90 px-5 pt-5 pb-3.5">
          <h3 className="m-0 text-lg font-bold tracking-[-0.02em] text-charcoal">Filters</h3>
          <div className="flex items-center gap-3">
            {hasActiveFilters && (
              <button
                type="button"
                className="cursor-pointer border-none bg-transparent p-1 text-xs font-semibold uppercase tracking-[0.08em] text-charcoal-mute transition-colors hover:text-accent"
                onClick={onClear}
                aria-label="Clear all filters"
              >
                Clear all
              </button>
            )}
          </div>
        </div>
        <div className={scrollAreaClass}>
          {renderFilterBody(`${uid}-desk`)}
        </div>
      </aside>
      )}

      <div
        className={`fixed inset-0 z-[1000] bg-[rgba(18,15,23,0.7)] backdrop-blur-[4px] transition-opacity duration-[320ms] ease-[cubic-bezier(0.22,1,0.36,1)] lg:hidden ${
          isOpen ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'
        }`}
        onClick={handleBackdropClick}
        role="dialog"
        aria-modal="true"
        aria-label="Product filters"
      >
        <div
          className={`fixed top-[92px] bottom-0 left-0 z-[1001] flex h-[calc(100dvh-92px)] max-h-[calc(100dvh-92px)] w-full max-w-[320px] flex-col border-r border-divider bg-porcelain shadow-[10px_0_40px_rgba(0,0,0,0.5)] transition-transform duration-[320ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
            isOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
          onClick={(e) => e.stopPropagation()}
        >
          <header className="sticky top-0 z-10 flex shrink-0 items-center justify-between border-b border-divider bg-porcelain p-4">
            <h3 className="m-0 text-lg font-bold tracking-[-0.02em] text-charcoal">Filters</h3>
            <button
              type="button"
              className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-sm border-none bg-transparent p-2 text-2xl leading-none text-charcoal transition-colors hover:bg-surface"
              onClick={onClose}
              aria-label="Close filters"
            >
              ×
            </button>
          </header>
          <div className="flex-1 overflow-x-hidden overflow-y-auto overscroll-contain p-4 pb-[max(1rem,env(safe-area-inset-bottom))] [-webkit-overflow-scrolling:touch]">
            <aside className="static h-auto max-h-none overflow-visible" aria-label="Product filters">
              <div className={scrollAreaClass.replace('px-5', 'px-0').replace('pt-1.5', 'pt-0')}>
                {renderFilterBody(`${uid}-mobile`)}
              </div>
            </aside>
          </div>
        </div>
      </div>
    </>
  );
}