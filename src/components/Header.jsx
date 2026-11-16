import { useState, useEffect, useRef } from 'react';
import WishlistDropdown from './WishlistDropdown';
import AnimatedIcon from './AnimatedIcon';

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
            <button
              type="button"
              className="icon-btn"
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
            <div className="wishlist-trigger" onClick={() => { setSearchOpen(false); setWishlistOpen(!wishlistOpen); }}>
              <button
                type="button"
                className="icon-btn"
                aria-label="Wishlist"
                aria-expanded={wishlistOpen}
                aria-haspopup="true"
              >
                <AnimatedIcon name="heart" size={22} aria-hidden="true" />
                {wishlistCount > 0 && <span className="wishlist-count" aria-live="polite">{wishlistCount}</span>}
              </button>
              <WishlistDropdown isOpen={wishlistOpen} onClose={() => setWishlistOpen(false)} onNavigate={onNavigate} />
            </div>
            <button type="button" className="icon-btn" aria-label="Account" onClick={() => onNavigate('account')}>
              <AnimatedIcon name="user" size={22} aria-hidden="true" />
            </button>
            <a className="icon-btn" href="https://wa.me/15550123456?text=Hi%20ALKEN%20TECH%20SERVICES" target="_blank" rel="noopener" aria-label="Chat on WhatsApp">
              <AnimatedIcon name="chat" size={22} aria-hidden="true" />
            </a>
            <span className="header-utils__divider" aria-hidden="true" />
            <button type="button" className="cart-button" onClick={onCartClick} aria-label={`Open cart, ${cartCount} items`}>
              <AnimatedIcon name="cart" size={22} className="cart-button__icon" aria-hidden="true" />
              {cartCount > 0 && <span className="cart-button__count" aria-live="polite">{cartCount}</span>}
            </button>
          </div>
        </div>
      </header>

      {/* Full-width search bar — GlideSelect expand/collapse easing */}
      <div
        id="header-search-bar"
        className={`search-bar${searchOpen ? ' is-open' : ''}`}
        aria-hidden={!searchOpen}
      >
        <div className="search-bar__panel">
          <div className="search-bar__panel-inner">
            <form className="search-bar__inner" onSubmit={handleSearchSubmit} role="search">
              <input
                ref={searchInputRef}
                type="search"
                placeholder="Search products…"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                aria-label="Search products"
                tabIndex={searchOpen ? 0 : -1}
              />
              <button type="submit" className="btn btn--primary btn--sm" tabIndex={searchOpen ? 0 : -1}>Search</button>
              <button
                type="button"
                className="btn btn--ghost btn--sm"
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
