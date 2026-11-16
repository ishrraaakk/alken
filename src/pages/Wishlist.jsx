import { useState, useEffect } from 'react';
import { WishlistState } from '../wishlist';
import { ProductDB } from '../lib/database';
import { CartState } from '../lib/cart';
import AnimatedIcon from '../components/AnimatedIcon';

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
          <AnimatedIcon name="emptyHeart" size={80} />
          <h2>Your Wishlist is Empty</h2>
          <p>Save products you love and come back to them later.</p>
          <button type="button" className="btn btn--primary btn--large" onClick={continueShopping}>
            <AnimatedIcon name="arrow" size={18} />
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
                  <AnimatedIcon name="close" size={20} />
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
                    className="btn btn--ghost btn--large wishlist-card__remove"
                    onClick={(e) => removeItem(e, p.id)}
                    aria-label={`Remove ${p.title} from wishlist`}
                  >
                    Remove
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      <footer className="wishlist-page__footer">
        <button type="button" className="btn btn--primary btn--large" onClick={continueShopping}>
          <AnimatedIcon name="arrow" size={18} />
          Continue Shopping
        </button>
      </footer>
    </main>
  );
}
