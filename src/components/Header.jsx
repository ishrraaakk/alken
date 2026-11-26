import { useState, useEffect, useRef } from 'react';
import WishlistDropdown from './WishlistDropdown';
import AnimatedIcon from './AnimatedIcon';

function navLinkClass(active) {
  return [
    'relative shrink-0 whitespace-nowrap px-0.5 py-2 text-[0.8125rem] font-medium tracking-[0.05em] uppercase leading-normal',
    'text-charcoal-soft transition-colors duration-150',
    'after:absolute after:bottom-0 after:left-0 after:h-0.5 after:bg-accent after:content-[""]',
    'after:right-full after:transition-[right] duration-300 ease-out',
    'hover:text-accent hover:after:right-0',
    active ? 'font-semibold text-accent after:right-0' : '',
  ]
    .filter(Boolean)
    .join(' ');
}

const iconBtnClass =
  'relative grid size-11 shrink-0 place-items-center rounded-full bg-transparent text-charcoal transition-colors duration-150 hover:bg-surface hover:text-charcoal focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-charcoal [&_.animated-icon]:pointer-events-none max-md:size-11';

export default function Header({ view, onNavigate, cartCount, wishlistCount, isAdmin, onCartClick }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [scrolled, setScrolled] = useState(false);
  const [wishlistOpen, setWishlistOpen] = useState(false);
  const searchInputRef = useRef(null);

  const closeAllDropdowns = () => {
    setWishlistOpen(false);
    setSearchOpen(false);
    setMobileMenuOpen(false);
  };

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!searchOpen) return undefined;
    const id = requestAnimationFrame(() => searchInputRef.current?.focus());
    const onKey = (e) => {
      if (e.key === 'Escape') setSearchOpen(false);
    };
    document.addEventListener('keydown', onKey);
    return () => {
      cancelAnimationFrame(id);
      document.removeEventListener('keydown', onKey);
    };
  }, [searchOpen]);

  /* Hashes must match App.jsx HASH_TO_VIEW / VIEW_TO_HASH (Pro Max Fix B).
     Desktop links now work without preventDefault on normal clicks. */
  const navItems = [
    { id: 'home', label: 'Home', path: '#/' },
    { id: 'shop', label: 'Shop', path: '#catalog' },
    { id: 'repair', label: 'Repair Services', path: '#repair-services' },
    { id: 'contact', label: 'Contact', path: '#contact' },
  ];
  if (isAdmin) navItems.push({ id: 'admin', label: 'Admin', path: '#admin' });

  const handleNavClick = (id) => {
    closeAllDropdowns();
    onNavigate(id);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      try { localStorage.setItem('alken_catalog_search', searchQuery.trim()); } catch (_) {}
    }
    closeAllDropdowns();
    onNavigate('shop');
  };

  return (
    <>
      <header
        className={[
          'fixed top-0 right-0 left-0 z-[100] box-border flex h-[92px] w-full max-w-full flex-nowrap items-center',
          'border-b border-divider bg-porcelain px-[clamp(24px,5vw,60px)]',
          'transition-[background,border-color,box-shadow] duration-300 ease-out',
          scrolled ? 'shadow-[0_4px_24px_rgba(0,0,0,0.35)]' : '',
        ]
          .filter(Boolean)
          .join(' ')}
        role="banner"
      >
        <div className="box-border flex h-20 w-full flex-nowrap items-center justify-between gap-6">
          {/* Left: Hamburger menu for mobile / tablet */}
          <button
            type="button"
            className="hidden h-9 w-11 shrink-0 place-items-center justify-self-start rounded-lg border border-divider bg-transparent hover:border-accent hover:bg-surface max-[1180px]:grid"
            aria-label={mobileMenuOpen ? 'Close mobile menu' : 'Open mobile menu'}
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((prev) => !prev)}
          >
            <span className="mx-auto my-1 block h-[3px] w-5 rounded-sm bg-charcoal" />
            <span className="mx-auto my-1 block h-[3px] w-5 rounded-sm bg-charcoal" />
            <span className="mx-auto my-1 block h-[3px] w-5 rounded-sm bg-charcoal" />
          </button>

          {/* Brand Logo */}
          <a
            href="#/"
            className="mr-auto inline-flex shrink-0 items-center text-charcoal no-underline transition-opacity duration-150 hover:opacity-[0.72] max-[1180px]:mr-0"
            aria-label="ALKEN TECH SERVICES — Home"
            onClick={(e) => {
              /* Let the hash drive navigation (Fix B): same-view clicks
                 need a manual trigger since hashchange won't fire. */
              if (view === 'home') { e.preventDefault(); onNavigate('home'); }
            }}
          >
            <span className="box-border inline-flex h-9 shrink-0 items-center justify-center rounded border border-accent bg-accent/10 px-3.5 text-[0.78rem] leading-none font-bold tracking-[0.14em] text-accent">
              ALKEN
            </span>
            <span className="ml-3 hidden text-[0.85rem] font-semibold tracking-[0.1em] text-charcoal uppercase whitespace-nowrap md:inline">
              TECH SERVICES
            </span>
          </a>

          {/* Center: Primary Navigation (Desktop) */}
          <nav
            className="hidden min-w-0 flex-1 flex-nowrap items-center justify-center gap-6 overflow-hidden min-[1181px]:flex max-[1320px]:gap-[18px]"
            aria-label="Primary"
          >
            {navItems.map((item) => (
              <a
                key={item.id}
                href={item.path}
                className={`${navLinkClass(view === item.id)} max-[1320px]:text-xs`}
                aria-current={view === item.id ? 'page' : undefined}
                onClick={(e) => {
                  if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return; // preserve open-in-new-tab
                  if (view === item.id) { e.preventDefault(); onNavigate(item.id); } // hash already matches
                }}
              >
                {item.label}
              </a>
            ))}
          </nav>

          {/* Right: Utility Zone */}
          <div className="ml-auto flex shrink-0 flex-nowrap items-center gap-1.5 max-md:gap-0.5">
            <button
              type="button"
              className={iconBtnClass}
              aria-label="Search products"
              aria-expanded={searchOpen}
              aria-controls="header-search-bar"
              onClick={() => {
                setWishlistOpen(false);
                setSearchOpen((s) => !s);
              }}
            >
              <AnimatedIcon name="search" size={22} aria-hidden="true" />
            </button>
            {/* Wishlist with Dropdown */}
            <div
              className="relative inline-flex"
              onClick={() => { setSearchOpen(false); setWishlistOpen(!wishlistOpen); }}
            >
              <button
                type="button"
                className={iconBtnClass}
                aria-label="Wishlist"
                aria-expanded={wishlistOpen}
                aria-haspopup="true"
              >
                <AnimatedIcon name="heart" size={22} aria-hidden="true" />
                {wishlistCount > 0 && (
                  <span
                    className="absolute top-1 right-1 grid min-h-[18px] min-w-[18px] place-items-center rounded-full bg-charcoal px-1 text-[0.62rem] leading-none font-bold text-porcelain"
                    aria-live="polite"
                  >
                    {wishlistCount}
                  </span>
                )}
              </button>
              <WishlistDropdown isOpen={wishlistOpen} onClose={() => setWishlistOpen(false)} onNavigate={onNavigate} />
            </div>
            <button type="button" className={iconBtnClass} aria-label="Account" onClick={() => onNavigate('account')}>
              <AnimatedIcon name="user" size={22} aria-hidden="true" />
            </button>
            <a
              className={iconBtnClass}
              href="https://wa.me/15550123456?text=Hi%20ALKEN%20TECH%20SERVICES"
              target="_blank"
              rel="noopener"
              aria-label="Chat on WhatsApp"
            >
              <AnimatedIcon name="chat" size={22} aria-hidden="true" />
            </a>
            <span className="mx-2 h-6 w-px bg-divider-strong" aria-hidden="true" />
            <button
              type="button"
              className="group ml-0.5 inline-flex min-h-11 min-w-11 items-center gap-2 rounded-full border border-divider-strong bg-surface px-4 py-2 text-sm font-medium tracking-wide text-charcoal transition-colors duration-150 hover:border-accent hover:bg-accent hover:text-porcelain max-md:px-3"
              onClick={onCartClick}
              aria-label={`Open cart, ${cartCount} items`}
            >
              <AnimatedIcon name="cart" size={22} className="shrink-0 pointer-events-none" aria-hidden="true" />
              {cartCount > 0 && (
                <span
                  className="grid min-h-5 min-w-5 place-items-center rounded-full bg-accent px-1 text-[0.68rem] leading-none font-bold text-porcelain transition-colors duration-150 group-hover:bg-porcelain group-hover:text-accent"
                  aria-live="polite"
                >
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Full-width search bar — GlideSelect expand/collapse easing */}
      <div
        id="header-search-bar"
        className={[
          'sticky top-[92px] z-[90] bg-surface border-b transition-[border-color] duration-200',
          searchOpen ? 'pointer-events-auto border-divider' : 'pointer-events-none border-transparent',
        ].join(' ')}
        aria-hidden={!searchOpen}
      >
        <div
          className={[
            'grid opacity-0 transition-[grid-template-rows,opacity,transform] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)]',
            searchOpen ? 'grid-rows-[1fr] translate-y-0 opacity-100' : 'grid-rows-[0fr] -translate-y-1.5',
          ].join(' ')}
        >
          <div className="min-h-0 overflow-hidden">
            <form
              className="mx-auto flex max-w-[1440px] items-center gap-2.5 px-gutter py-3.5 max-md:flex-wrap"
              onSubmit={handleSearchSubmit}
              role="search"
            >
              <input
                ref={searchInputRef}
                type="search"
                placeholder="Search products…"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                aria-label="Search products"
                tabIndex={searchOpen ? 0 : -1}
                className="h-12 min-w-0 flex-1 rounded-full border border-divider-strong bg-porcelain px-4 font-inherit text-base text-charcoal placeholder:text-charcoal-mute placeholder:opacity-90 focus:border-charcoal focus:outline-none max-md:w-full"
              />
              <button type="submit" className="btn btn--primary btn--sm shrink-0" tabIndex={searchOpen ? 0 : -1}>
                Search
              </button>
              <button
                type="button"
                className="btn btn--ghost btn--sm shrink-0"
                onClick={() => setSearchOpen(false)}
                tabIndex={searchOpen ? 0 : -1}
              >
                Close
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Mobile Slide-out Menu */}
      <div
        className={`mobile-menu fixed inset-0 z-[350] ${mobileMenuOpen ? 'is-open visible pointer-events-auto' : 'invisible pointer-events-none'}`}
        role="dialog"
        aria-modal="true"
        aria-label="Navigation menu"
      >
        <div
          className={`absolute inset-0 bg-[rgba(26,26,30,0.42)] transition-opacity duration-300 ease-out mobile-menu__scrim ${mobileMenuOpen ? 'opacity-100' : 'opacity-0'}`}
          onClick={closeAllDropdowns}
        />
        <div
          className={[
            'mobile-menu__panel absolute top-[92px] left-0 flex h-[calc(100dvh-92px)] w-[min(340px,88vw)] flex-col overflow-y-auto',
            'border-r border-divider-strong bg-porcelain text-charcoal transition-transform duration-300 ease-out',
            mobileMenuOpen ? 'translate-x-0' : '-translate-x-full',
          ].join(' ')}
        >
          <div className="flex items-center justify-between border-b border-divider px-5 py-4 mobile-menu__header">
            <span className="inline-flex items-center pointer-events-none">
              <span className="box-border inline-flex h-9 shrink-0 items-center justify-center rounded border border-accent bg-accent/10 px-3.5 text-[0.78rem] leading-none font-bold tracking-[0.14em] text-accent">
                ALKEN
              </span>
            </span>
            <button
              type="button"
              className="drawer__close flex size-11 items-center justify-center border-none bg-transparent p-0 text-2xl leading-none text-charcoal hover:text-accent"
              onClick={closeAllDropdowns}
              aria-label="Close menu"
            >
              ×
            </button>
          </div>
          <nav className="mobile-menu__nav flex flex-col px-5 py-4" aria-label="Mobile">
            {navItems.map((item) => (
              <a
                key={item.id}
                href={item.path}
                className={[
                  'flex min-h-12 items-center border-b border-divider px-1 py-3 text-base font-medium text-charcoal',
                  'hover:text-charcoal-mute',
                  view === item.id ? 'nav__link--active text-accent' : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
                onClick={(e) => {
                  if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
                  if (view === item.id) { e.preventDefault(); handleNavClick(item.id); }
                }}
              >
                {item.label}
              </a>
            ))}
            <a
              href="#account"
              className={[
                'flex min-h-12 items-center border-b border-divider px-1 py-3 text-base font-medium text-charcoal',
                'hover:text-charcoal-mute',
                view === 'account' ? 'nav__link--active text-accent' : '',
              ]
                .filter(Boolean)
                .join(' ')}
              onClick={(e) => {
                if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
                if (view === 'account') { e.preventDefault(); handleNavClick('account'); }
              }}
            >
              Account
            </a>
          </nav>
          <div className="mobile-menu__utils mt-auto flex flex-col gap-2.5 p-5">
            <button type="button" className="btn btn--primary" onClick={() => handleNavClick('shop')}>
              Search Store
            </button>
            <a
              className="btn btn--ghost"
              href="https://wa.me/15550123456?text=Hi%20ALKEN%20TECH%20SERVICES"
              target="_blank"
              rel="noopener"
            >
              WhatsApp
            </a>
          </div>
        </div>
      </div>
    </>
  );
}