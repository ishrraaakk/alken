import { useState, useEffect, useRef, createContext, useContext } from 'react';
import Header from './components/Header';
import Footer from './components/Footer';
import CursorGridBackgroundComponent from './components/CursorGridBackground';
import CartDrawer from './components/CartDrawer';
import SignIn from './components/SignIn';
import Home from './pages/Home';
import Shop from './pages/Shop';
import ProductDetail from './pages/ProductDetail';
import RepairServices from './pages/RepairServices';
import BookRepair from './pages/BookRepair';
import About from './pages/About';
import Contact from './pages/Contact';
import Account from './pages/Account';
import Admin from './pages/Admin';
import CheckoutPage from './pages/CheckoutPage';
import Wishlist from './pages/Wishlist';
import TrackOrderPage from './pages/TrackOrder';
import OrderConfirmation from './pages/OrderConfirmation';
import { AuthDB } from './lib/auth';
import { CartState } from './lib/cart';
import { WishlistState } from './wishlist';
import { saveShopFilters } from './lib/shop-filters';

/* ============================================================
   REPAIR SELECTION SHARED STATE
   Single source of truth for device → brand → model → issue
   flows seamlessly between Price Estimator and Book a Repair
   ============================================================ */

const RepairSelectionContext = createContext(null);

function RepairSelectionProvider({ children }) {
  const [repairSelection, setRepairSelection] = useState({
    category: null,
    brand: '',
    model: '',
    issues: [],
    unsure: '',
    estimatedPrice: null,
    turnaround: '',
    hasExactPrice: false,
    priceType: 'fixed',
    warranty: '',
    service: '',
  });

  const updateRepairSelection = (updates) => {
    setRepairSelection((prev) => ({ ...prev, ...updates }));
  };

  const clearRepairSelection = () => {
    setRepairSelection({
      category: null,
      brand: '',
      model: '',
      issues: [],
      unsure: '',
      estimatedPrice: null,
      turnaround: '',
      hasExactPrice: false,
      priceType: 'fixed',
      warranty: '',
      service: '',
    });
  };

  const value = {
    repairSelection,
    updateRepairSelection,
    clearRepairSelection,
  };

  return (
    <RepairSelectionContext.Provider value={value}>
      {children}
    </RepairSelectionContext.Provider>
  );
}

export function useRepairSelection() {
  const ctx = useContext(RepairSelectionContext);
  if (!ctx) {
    throw new Error('useRepairSelection must be used within RepairSelectionProvider');
  }
  return ctx;
}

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
  '#checkout': 'checkout',
  '#wishlist': 'wishlist',
  '#track-order': 'track-order',
  '#order-confirmation': 'order-confirmation',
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
  signin: '#signin',
  checkout: '#checkout',
  wishlist: '#wishlist',
  'track-order': '#track-order',
  'order-confirmation': '#order-confirmation',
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
  const orderConfirmationMatch = raw.match(/^#order-confirmation\/([^/?#]+)/i);
  if (orderConfirmationMatch) {
    return {
      view: 'order-confirmation',
      orderId: decodeURIComponent(orderConfirmationMatch[1]),
      productId: null,
      shopCategory: null,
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
  const [orderId, setOrderId] = useState(initial.orderId);
  const [pageKey, setPageKey] = useState(0);
  const [cartOpen, setCartOpen] = useState(false);
  const [cartCount, setCartCount] = useState(CartState.count());
  const [wishlistCount, setWishlistCount] = useState(WishlistState.count());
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

  /* Auto-close cart drawer when navigating to checkout (via hash change or direct navigation) */
  useEffect(() => {
    if (view === 'checkout') {
      closeCart();
    }
  }, [view]);

  useEffect(() => {
    const unsubCart = CartState.subscribe(() => setCartCount(CartState.count()));
    return () => { unsubCart?.(); };
  }, []);

  useEffect(() => {
    const unsubWishlist = WishlistState.subscribe(() => setWishlistCount(WishlistState.count()));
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
  const toggleCart = () => setCartOpen((prev) => !prev);
  const goToCheckout = () => { closeCart(); navigate('checkout'); };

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
      case 'checkout': return <CheckoutPage onNavigate={navigate} onClose={() => navigate('shop')} />;
      case 'wishlist': return <Wishlist onNavigate={navigate} />;
      case 'track-order': return <TrackOrderPage onNavigate={navigate} />;
      case 'order-confirmation': return <OrderConfirmation orderId={orderId || initial.orderId} onNavigate={navigate} />;
      default: return <Home onNavigate={navigate} />;
    }
  };

  return (
    <RepairSelectionProvider>
      <CursorGridBackgroundComponent />
      <Header view={headerView} onNavigate={navigate} cartCount={cartCount} wishlistCount={wishlistCount} isAdmin={isAdmin} onCartClick={toggleCart} />
      <div key={pageKey} className="page-enter">
        {renderView()}
      </div>
      <Footer onNavigate={navigate} view={headerView} />
      <CartDrawer isOpen={cartOpen} onClose={closeCart} onCheckout={goToCheckout} />
    </RepairSelectionProvider>
  );
}