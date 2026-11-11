import { useState, useEffect, useRef } from 'react';
import Header from './components/Header';
import Footer from './components/Footer';
import CursorGridBackgroundComponent from './components/CursorGridBackground';
import CartDrawer from './components/CartDrawer';
import Checkout from './components/Checkout';
import Home from './pages/Home';
import Shop from './pages/Shop';
import ProductDetail from './pages/ProductDetail';
import RepairServices from './pages/RepairServices';
import BookRepair from './pages/BookRepair';
import About from './pages/About';
import Contact from './pages/Contact';
import Account from './pages/Account';
import Admin from './pages/Admin';
import { AuthDB } from './lib/auth';
import { CartState } from './lib/cart';
import { saveShopFilters } from './lib/shop-filters';

/* Hash routing:
   #catalog | #shop → shop PLP
   #product/:id → product detail (GGEZ-style multi-page flow)
   Other hashes map to existing views. */
const HASH_TO_VIEW = {
  '#/': 'home',
  '/': 'home',
  '#': 'home',
  '': 'home',
  '#catalog': 'shop',
  '#shop': 'shop',
  '#repair-services': 'repair',
  '#repair': 'repair',
  '#book-repair': 'book',
  '#book': 'book',
  '#about': 'about',
  '#contact': 'contact',
  '#account': 'account',
  '#admin': 'admin',
};
const VIEW_TO_HASH = {
  home: '#/',
  shop: '#catalog',
  repair: '#repair-services',
  book: '#book-repair',
  about: '#about',
  contact: '#contact',
  account: '#account',
  admin: '#admin',
};

function parseRoute(hash = window.location.hash) {
  const raw = hash || '#/';
  const productMatch = raw.match(/^#product\/([^/?#]+)/i);
  if (productMatch) {
    return {
      view: 'product',
      productId: decodeURIComponent(productMatch[1]),
      shopCategory: null,
    };
  }
  const catalogMatch = raw.match(/^#catalog(?:\/([^/?#]+))?/i);
  if (catalogMatch || raw === '#shop') {
    return {
      view: 'shop',
      productId: null,
      shopCategory: catalogMatch?.[1] ? decodeURIComponent(catalogMatch[1]) : null,
    };
  }
  return {
    view: HASH_TO_VIEW[raw] || 'home',
    productId: null,
    shopCategory: null,
  };
}

export default function App() {
  const initial = parseRoute();
  const [view, setView] = useState(initial.view);
  const [productId, setProductId] = useState(initial.productId);
  const [shopCategoryHint, setShopCategoryHint] = useState(initial.shopCategory);
  const [pageKey, setPageKey] = useState(0);
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [cartCount, setCartCount] = useState(CartState.count());
  const [wishlistCount, setWishlistCount] = useState(() => {
    try { return (JSON.parse(localStorage.getItem('crouton_alpha_wishlist') || '[]')).length; } catch (_) { return 0; }
  });
  const [isAdmin] = useState(AuthDB.isAdmin());
  const pendingScrollRef = useRef(null);
  const viewRef = useRef(view);
  const productRef = useRef(productId);
  viewRef.current = view;
  productRef.current = productId;

  const applyRoute = (route, bumpKey = true) => {
    const changed =
      route.view !== viewRef.current ||
      route.productId !== productRef.current;
    setView(route.view);
    setProductId(route.productId);
    setShopCategoryHint(route.shopCategory);
    if (changed && bumpKey) setPageKey((k) => k + 1);
  };

  const navigate = (newView, options = {}) => {
    if (newView === 'shop' && options.category && options.category !== 'All') {
      saveShopFilters({ category: options.category });
      const hash = `#catalog/${encodeURIComponent(options.category)}`;
      if (window.location.hash !== hash) window.location.hash = hash;
      else applyRoute(parseRoute(hash));
      return;
    }
    if (newView === 'shop') {
      const hash = '#catalog';
      if (window.location.hash !== hash) window.location.hash = hash;
      else applyRoute(parseRoute(hash));
      return;
    }
    const hash = VIEW_TO_HASH[newView] || '#/';
    if (window.location.hash !== hash) {
      window.location.hash = hash;
    } else {
      applyRoute({ view: newView, productId: null, shopCategory: null });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const openProduct = (id) => {
    const hash = `#product/${encodeURIComponent(id)}`;
    if (window.location.hash !== hash) window.location.hash = hash;
    else applyRoute(parseRoute(hash));
  };

  useEffect(() => {
    const onHash = () => {
      const route = parseRoute();
      applyRoute(route);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  useEffect(() => {
    const unsubCart = CartState.subscribe(() => setCartCount(CartState.count()));
    return () => { unsubCart?.(); };
  }, []);

  useEffect(() => {
    const unsubWishlist = CartState.subscribe(() => {
      try { setWishlistCount((JSON.parse(localStorage.getItem('crouton_alpha_wishlist') || '[]')).length); } catch (_) { setWishlistCount(0); }
    });
    return () => { unsubWishlist?.(); };
  }, []);

  useEffect(() => {
    const target = pendingScrollRef.current;
    if (!target) return;
    pendingScrollRef.current = null;
    const t = setTimeout(() => {
      const el = document.getElementById(target);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 80);
    return () => clearTimeout(t);
  }, [view]);

  const openCart = () => setCartOpen(true);
  const closeCart = () => setCartOpen(false);
  const goToCheckout = () => { setCartOpen(false); setCheckoutOpen(true); };
  const goBackToCart = () => setCheckoutOpen(false);

  const headerView = view === 'product' ? 'shop' : view;

  const renderView = () => {
    switch (view) {
      case 'shop':
        return (
          <Shop
            onCartClick={openCart}
            onOpenProduct={openProduct}
            categoryHint={shopCategoryHint}
          />
        );
      case 'product':
        return (
          <ProductDetail
            productId={productId}
            onNavigate={navigate}
            onCartClick={openCart}
            onOpenProduct={openProduct}
          />
        );
      case 'repair': return <RepairServices onNavigate={navigate} />;
      case 'book': return <BookRepair onNavigate={navigate} />;
      case 'about': return <About onNavigate={navigate} />;
      case 'contact': return <Contact onNavigate={navigate} />;
      case 'account': return <Account onNavigate={navigate} />;
      case 'admin': return <Admin onNavigate={navigate} />;
      default: return <Home onNavigate={navigate} />;
    }
  };

  return (
    <>
      <CursorGridBackgroundComponent />
      <Header view={headerView} onNavigate={navigate} cartCount={cartCount} wishlistCount={wishlistCount} isAdmin={isAdmin} onCartClick={openCart} />
      <div key={pageKey} className="page-enter">
        {renderView()}
      </div>
      <Footer onNavigate={navigate} view={headerView} />
      <CartDrawer isOpen={cartOpen} onClose={closeCart} onCheckout={goToCheckout} />
      <Checkout isOpen={checkoutOpen} onClose={closeCart} onBack={goBackToCart} />
    </>
  );
}
