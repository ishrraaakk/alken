import { useState, useEffect } from 'react';
import { WishlistState } from '../wishlist';
import { ProductDB } from '../database';
import { CartState } from '../cart';

const formatPrice = (n) => '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2 });

export default function Wishlist({ onNavigate }) {
  const [items, setItems] = useState([]);

  useEffect(() => {
    const initial = WishlistState.list();
    const detailed = initial.map(id => {
      const p = ProductDB.getById(id);
      return p ? { ...p, qty: 1 } : null;
    }).filter(Boolean);
    setItems(detailed);

    const unsub = WishlistState.subscribe((ids) => {
      const detailed = ids.map(id => {
        const p = ProductDB.getById(id);
        return p ? { ...p, qty: 1 } : null;
      }).filter(Boolean);
      setItems(detailed);
    });
    return unsub;
  }, []);

  const removeItem = (e, id) => {
    e.stopPropagation();
    WishlistState.remove(id);
  };

  const addToCart = (e, product) => {
    e.stopPropagation();
    if (CartState.qtyOf(product.id) < product.stock) {
      CartState.add(product.id, 1);
    }
  };

  const clearWishlist = () => {
    if (window.confirm('Remove all items from your wishlist?')) {
      WishlistState.clear();
    }
  };

  const continueShopping = () => onNavigate('shop');

  return (
    <main className="wishlist-page" role="main">
      <header className="wishlist-page__header">
        <div className="wishlist-page__inner">
          <h1 className="wishlist-page__title">Wishlist</h1>
          <p className="wishlist-page__subtitle">
            {items.length} item{items.length !== 1 ? 's' : ''} saved for later
          </p>
          {items.length > 0 && (
            <button
              type="button"
              className="wishlist-page__clear"
              onClick={clearWishlist}
            >
              Clear Wishlist
            </button>
          )}
        </div>
      </header>

      {items.length === 0 ? (
        <div className="wishlist-page__empty">
          <svg width="80" height="80" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
            <path d="M12 21s-7.5-4.6-10-9C.4 8.9 2.2 5.5 5.4 5c1.9-.3 3.7.5 4.6 2.1.9-1.6 2.7-2.4 4.6-2.1 3.2.5 5 3.9 3.4 7-2.5 4.4-6 9-6 9z" />
          </svg>
          <h2>Your Wishlist is Empty</h2>
          <p>Save products you love and come back to them later.</p>
          <button type="button" className="btn btn--primary btn--large" onClick={continueShopping}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <line x1="12" y1="5" x2="12" y2="19"/>
              <polyline points="19 12 12 19 5 12"/>
            </svg>
            Explore Products
          </button>
        </div>
      ) : (
        <div className="wishlist-page__grid">
          {items.map((p) => (
            <article key={p.id} className="wishlist-card">
              <div className="wishlist-card__image">
                <img
                  src={p.imageUrl}
                  alt={p.title}
                  loading="lazy"
                  width="200"
                  height="200"
                />
                <button
                  type="button"
                  className="wishlist-card__remove"
                  onClick={(e) => removeItem(e, p.id)}
                  aria-label={`Remove ${p.title} from wishlist`}
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                    <line x1="18" y1="6" x2="6" y2="18"/>
                    <line x1="6" y1="6" x2="18" y2="18"/>
                  </svg>
                </button>
              </div>

              <div className="wishlist-card__content">
                <span className="wishlist-card__brand">{p.title.split(' ')[0]}</span>
                <h3 className="wishlist-card__name">{p.title}</h3>
                <p className="wishlist-card__desc">{p.description}</p>

                <div className="wishlist-card__meta">
                  <span className="wishlist-card__stock">
                    {p.stock === 0 ? 'Out of Stock' : `In stock · ${p.stock}`}
                  </span>
                  <span className="wishlist-card__price">{formatPrice(p.price)}</span>
                </div>

                <div className="wishlist-card__actions">
                  <button
                    type="button"
                    className="btn btn--primary btn--large wishlist-card__add-cart"
                    onClick={(e) => addToCart(e, p)}
                    disabled={p.stock === 0}
                    aria-label={`Add ${p.title} to cart`}
                  >
                    {p.stock === 0 ? 'Unavailable' : 'Add to Cart'}
                  </button>
                  <button
                    type="button"
                    className="btn btn--outline btn--large wishlist-card__remove"
                    onClick={(e) => removeItem(e, p.id)}
                    aria-label={`Remove ${p.title} from wishlist`}
                  >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                      <line x1="18" y1="6" x2="6" y2="18"/>
                      <line x1="6" y1="6" x2="18" y2="18"/>
                    </svg>
                    Remove from Wishlist
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      <footer className="wishlist-page__footer">
        <button type="button" className="btn btn--primary btn--large" onClick={continueShopping}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <line x1="12" y1="5" x2="12" y2="19"/>
            <polyline points="19 12 12 19 5 12"/>
          </svg>
          Continue Shopping
        </button>
      </footer>
    </main>
  );
}