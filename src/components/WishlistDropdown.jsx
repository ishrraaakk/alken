import { useState, useEffect, useRef } from 'react';
import { WishlistState } from '../wishlist';
import { ProductDB } from '../database';
import { CartState } from '../cart';

const formatPrice = (n) => '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2 });

export default function WishlistDropdown({ isOpen, onClose, onNavigate }) {
  const [items, setItems] = useState([]);
  const dropdownRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return;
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
  }, [isOpen]);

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

  const goToProduct = (id) => {
    onNavigate('shop');
    onClose();
    // Could scroll to product or open detail view
  };

  if (!isOpen) return null;

  return (
    <div className="wishlist-dropdown" role="dialog" aria-label="Wishlist">
      <div className="wishlist-dropdown__scrim" onClick={onClose} />
      <div className="wishlist-dropdown__panel" ref={dropdownRef}>
        <header className="wishlist-dropdown__header">
          <h3 className="wishlist-dropdown__title">Wishlist</h3>
          <button
            type="button"
            className="wishlist-dropdown__close"
            onClick={onClose}
            aria-label="Close wishlist"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <line x1="18" y1="6" x2="6" y2="18"/>
              <line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
        </header>

        {items.length === 0 ? (
          <div className="wishlist-dropdown__empty">
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
              <path d="M12 21s-7.5-4.6-10-9C.4 8.9 2.2 5.5 5.4 5c1.9-.3 3.7.5 4.6 2.1.9-1.6 2.7-2.4 4.6-2.1 3.2.5 5 3.9 3.4 7-2.5 4.4-6 9-6 9z" />
            </svg>
            <p>Your wishlist is empty</p>
            <button type="button" className="btn btn--primary btn--sm" onClick={() => { onClose(); onNavigate('shop'); }}>
              Explore Products
            </button>
          </div>
        ) : (
          <>
            <ul className="wishlist-dropdown__list" role="list">
              {items.map((p) => (
                <li key={p.id} className="wishlist-dropdown__item">
                  <img
                    className="wishlist-dropdown__img"
                    src={p.imageUrl}
                    alt={p.title}
                    loading="lazy"
                    width="56"
                    height="56"
                  />
                  <div className="wishlist-dropdown__info">
                    <span className="wishlist-dropdown__brand">{p.title.split(' ')[0]}</span>
                    <h4 className="wishlist-dropdown__name">{p.title}</h4>
                    <span className="wishlist-dropdown__price">{formatPrice(p.price)}</span>
                  </div>
                  <div className="wishlist-dropdown__actions">
                    <button
                      type="button"
                      className="wishlist-dropdown__add-cart"
                      onClick={(e) => addToCart(e, p)}
                      aria-label={`Add ${p.title} to cart`}
                    >
                      Add to Cart
                    </button>
                    <button
                      type="button"
                      className="wishlist-dropdown__remove"
                      onClick={(e) => removeItem(e, p.id)}
                      aria-label={`Remove ${p.title} from wishlist`}
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                        <line x1="18" y1="6" x2="6" y2="18"/>
                        <line x1="6" y1="6" x2="18" y2="18"/>
                      </svg>
                    </button>
                  </div>
                </li>
              ))}
            </ul>
            <footer className="wishlist-dropdown__footer">
              <button
                type="button"
                className="btn btn--primary"
                onClick={() => { onClose(); onNavigate('wishlist'); }}
              >
                View All Wishlist
              </button>
            </footer>
          </>
        )}
      </div>
    </div>
  );
}