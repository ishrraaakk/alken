import { useState, useEffect, useRef } from 'react';
import { WishlistState } from '../wishlist';
import { ProductDB } from '../lib/database';
import { CartState } from '../lib/cart';
import AnimatedIcon from './AnimatedIcon';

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
            <AnimatedIcon name="close" size={20} />
          </button>
        </header>

        {items.length === 0 ? (
          <div className="wishlist-dropdown__empty">
            <AnimatedIcon name="emptyHeart" size={48} />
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
                      Remove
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