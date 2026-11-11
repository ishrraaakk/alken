import { useState, useEffect } from 'react';
import WishlistDropdown from './WishlistDropdown';

export default function Header({ view, onNavigate, cartCount, wishlistCount, isAdmin, onCartClick }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [scrolled, setScrolled] = useState(false);
  const [wishlistOpen, setWishlistOpen] = useState(false);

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

  /* Hashes must match App.jsx HASH_TO_VIEW / VIEW_TO_HASH (Pro Max Fix B).
     Desktop links now work without preventDefault on normal clicks. */
  const navItems = [
    { id: 'home', label: 'Home', path: '#/' },
    { id: 'shop', label: 'Shop', path: '#catalog' },
    { id: 'repair', label: 'Repair Services', path: '#repair-services' },
    { id: 'book', label: 'Book a Repair', path: '#book-repair' },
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
      <header className={`site-header${scrolled ? ' is-scrolled' : ' is-top'}`} role="banner">
        <div className="site-header__inner">
          {/* Left: Hamburger menu for mobile / tablet */}
          <button
            type="button"
            className="hamburger"
            aria-label="Open mobile menu"
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen(true)}
          >
            <span />
            <span />
            <span />
          </button>

          {/* Brand Logo */}
          <a
            href="#/"
            className="brand"
            aria-label="ALKEN TECH SERVICES — Home"
            onClick={(e) => {
              /* Let the hash drive navigation (Fix B): same-view clicks
                 need a manual trigger since hashchange won't fire. */
              if (view === 'home') { e.preventDefault(); onNavigate('home'); }
            }}
          >
            <span className="brand__mark">ALKEN</span>
            <span className="brand__name">TECH SERVICES</span>
          </a>

          {/* Center: Primary Navigation (Desktop) */}
          <nav className="nav" aria-label="Primary">
            {navItems.map((item) => (
              <a
                key={item.id}
                href={item.path}
                className={`nav__link ${view === item.id ? 'nav__link--active' : ''}`}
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
          <div className="header-utils">
            <button type="button" className="icon-btn" aria-label="Search products" aria-expanded={searchOpen} onClick={() => setSearchOpen((s) => !s)}>
              <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/></svg>
            </button>
            {/* Wishlist with Dropdown */}
            <div className="wishlist-trigger" onClick={() => { closeAllDropdowns(); setWishlistOpen(!wishlistOpen); }}>
              <button
                type="button"
                className="icon-btn"
                aria-label="Wishlist"
                aria-expanded={wishlistOpen}
                aria-haspopup="true"
              >
                <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
                </svg>
                {wishlistCount > 0 && <span className="wishlist-count" aria-live="polite">{wishlistCount}</span>}
              </button>
              <WishlistDropdown isOpen={wishlistOpen} onClose={() => setWishlistOpen(false)} onNavigate={onNavigate} />
            </div>
            <button type="button" className="icon-btn" aria-label="Account" onClick={() => onNavigate('account')}>
              <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-6 8-6s8 2 8 6"/></svg>
            </button>
            <a className="icon-btn" href="https://wa.me/15550123456?text=Hi%20ALKEN%20TECH%20SERVICES" target="_blank" rel="noopener" aria-label="Chat on WhatsApp">
              <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>
            </a>
            <span className="header-utils__divider" aria-hidden="true" />
            <button type="button" className="cart-button" onClick={onCartClick} aria-label={`Open cart, ${cartCount} items`}>
              <svg className="cart-button__icon" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M6 7h15l-1.5 9h-12z" />
                <path d="M6 7L5 3H2" />
                <circle cx="9" cy="20" r="1" />
                <circle cx="18" cy="20" r="1" />
              </svg>
              {cartCount > 0 && <span className="cart-button__count" aria-live="polite">{cartCount}</span>}
            </button>
          </div>
        </div>
      </header>

      {/* Search Bar */}
      <div className="search-bar" hidden={!searchOpen}>
        <form className="search-bar__inner" onSubmit={handleSearchSubmit} role="search">
          <input
            type="search"
            placeholder="Search products…"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            aria-label="Search products"
            autoFocus={searchOpen}
          />
          <button type="submit" className="btn btn--primary btn--sm">Search</button>
          <button type="button" className="btn btn--ghost btn--sm" onClick={() => setSearchOpen(false)}>Close</button>
        </form>
      </div>

      {/* Mobile Slide-out Menu */}
      <div className={`mobile-menu ${mobileMenuOpen ? 'is-open' : ''}`} role="dialog" aria-modal="true" aria-label="Navigation menu">
        <div className="mobile-menu__scrim" onClick={closeAllDropdowns} />
        <div className="mobile-menu__panel">
          <div className="mobile-menu__header">
            <span className="brand" style={{ pointerEvents: 'none' }}>
              <span className="brand__mark">ALKEN</span>
            </span>
            <button
              type="button"
              className="drawer__close"
              onClick={closeAllDropdowns}
              aria-label="Close menu"
            >
              ×
            </button>
          </div>
          <nav className="mobile-menu__nav" aria-label="Mobile">
            {navItems.map((item) => (
              <a
                key={item.id}
                href={item.path}
                className={view === item.id ? 'nav__link--active' : ''}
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
              className={view === 'account' ? 'nav__link--active' : ''}
              onClick={(e) => {
                if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
                if (view === 'account') { e.preventDefault(); handleNavClick('account'); }
              }}
            >
              Account
            </a>
          </nav>
          <div className="mobile-menu__utils">
            <button type="button" className="btn btn--primary" onClick={() => handleNavClick('shop')}>
              Search Store
            </button>
            <a className="btn btn--ghost" href="https://wa.me/15550123456?text=Hi%20ALKEN%20TECH%20SERVICES" target="_blank" rel="noopener">WhatsApp</a>
          </div>
        </div>
      </div>
    </>
  );
}
