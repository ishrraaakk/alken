import { useState, useEffect, useRef } from 'react';
import Header from './components/Header';
import Footer from './components/Footer';
import CursorGridBackgroundComponent from './components/CursorGridBackground';
import CartDrawer from './components/CartDrawer';
import SignIn from './components/SignIn';
import Home from './pages/Home';
import Shop from './pages/Shop';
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

/* Pro Max Fix B: view <-> hash deep linking (#9 Navigation).
   Hash values like #shop / #repair-services / #book-repair keep browser
   Back/Forward, deep links and shareable URLs working in this SPA.
   Legacy in-page anchors (Home #about / #contact) are preserved via
   pendingScrollRef and never sent through the router. */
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
function viewFromHash() {
  const hash = window.location.hash;
  if (hash.startsWith('#order-confirmation/')) {
    return 'order-confirmation';
  }
  return HASH_TO_VIEW[hash] || 'home';
}

export default function App() {
  const [view, setView] = useState(() => viewFromHash());
  const [pageKey, setPageKey] = useState(0);
  const [cartOpen, setCartOpen] = useState(false);
  const [cartCount, setCartCount] = useState(CartState.count());
  const [wishlistCount, setWishlistCount] = useState(WishlistState.count());
  const [isAdmin] = useState(AuthDB.isAdmin());
  const pendingScrollRef = useRef(null);
  const viewRef = useRef(view);
  viewRef.current = view;

  const navigate = (newView, orderId) => {
    let hash = VIEW_TO_HASH[newView] || '#/';
    if (newView === 'order-confirmation' && orderId) {
      hash = `#order-confirmation/${orderId}`;
    }
    /* Only push a history entry when the target differs — prevents
       duplicate stack entries on repeated clicks / same-view nav. */
    if (window.location.hash !== hash) {
      window.location.hash = hash; // triggers hashchange -> single source of truth
    } else {
      setView(newView);
      setPageKey((k) => k + 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  /* Browser Back/Forward + manual hash edits. */
  useEffect(() => {
    const onHash = () => {
      const next = viewFromHash();
      if (next !== viewRef.current) {
        setView(next);
        setPageKey((k) => k + 1);
      }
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
  const goToCheckout = () => { closeCart(); navigate('checkout'); };

  const renderView = () => {
    const orderId = view === 'order-confirmation'
      ? window.location.hash.replace('#order-confirmation/', '')
      : null;

    switch (view) {
      case 'shop': return <Shop onNavigate={navigate} />;
      case 'repair': return <RepairServices onNavigate={navigate} />;
      case 'book': return <BookRepair onNavigate={navigate} />;
      case 'about': return <About onNavigate={navigate} />;
      case 'contact': return <Contact onNavigate={navigate} />;
      case 'account': return <Account onNavigate={navigate} />;
      case 'admin': return <Admin onNavigate={navigate} />;
      case 'checkout': return <CheckoutPage onNavigate={navigate} onClose={() => navigate('shop')} />;
      case 'wishlist': return <Wishlist onNavigate={navigate} />;
      case 'track-order': return <TrackOrderPage onNavigate={navigate} />;
      case 'order-confirmation': return <OrderConfirmation orderId={orderId} onNavigate={navigate} />;
      default: return <Home onNavigate={navigate} />;
    }
  };

  return (
    <>
      <CursorGridBackgroundComponent />
      <Header view={view} onNavigate={navigate} cartCount={cartCount} wishlistCount={wishlistCount} isAdmin={isAdmin} onCartClick={openCart} />
      <div key={pageKey} className="page-enter">
        {renderView()}
      </div>
      <Footer onNavigate={navigate} view={view} />
      <CartDrawer isOpen={cartOpen} onClose={closeCart} onCheckout={goToCheckout} />
    </>
  );
}