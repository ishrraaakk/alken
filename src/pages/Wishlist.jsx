import { useState, useEffect } from 'react';
import { WishlistState } from '../wishlist';
import { ProductDB } from '../lib/database';
import { CartState } from '../lib/cart';
import AnimatedIcon from '../components/AnimatedIcon';
import { formatPrice } from '../lib/format';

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
    <main className="min-h-screen bg-porcelain pb-16 text-charcoal" role="main">
      <header className="mx-auto max-w-[1440px] px-[clamp(24px,5vw,60px)] pt-12 pb-6">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <h1 className="m-0 text-[clamp(1.75rem,4vw,2.5rem)] font-bold tracking-[-0.02em] text-charcoal">
              Wishlist
            </h1>
            <p className="mt-1 mb-0 text-base text-charcoal-mute">
              {items.length} item{items.length !== 1 ? 's' : ''} saved for later
            </p>
          </div>
          {items.length > 0 && (
            <button
              type="button"
              className="cursor-pointer rounded-sm border border-divider bg-transparent px-5 py-2.5 text-[0.8rem] font-semibold uppercase tracking-[0.08em] text-charcoal-mute transition-all duration-[180ms] hover:border-error hover:bg-error/5 hover:text-error"
              onClick={clearWishlist}
            >
              Clear Wishlist
            </button>
          )}
        </div>
      </header>

      {items.length === 0 ? (
        <div className="mx-auto flex min-h-[320px] max-w-[480px] flex-col items-center justify-center gap-3 rounded-xl border border-divider bg-surface px-8 py-16 text-center">
          <AnimatedIcon name="emptyHeart" size={80} />
          <h2 className="m-0 mb-1 text-2xl font-bold text-charcoal">Your Wishlist is Empty</h2>
          <p className="m-0 max-w-[360px] text-charcoal-soft">Save products you love and come back to them later.</p>
          <button type="button" className="btn btn--primary btn--large mt-2" onClick={continueShopping}>
            <AnimatedIcon name="arrow" size={18} />
            Explore Products
          </button>
        </div>
      ) : (
        <div className="mx-auto grid max-w-[1440px] grid-cols-[repeat(auto-fill,minmax(280px,1fr))] gap-6 px-[clamp(24px,5vw,60px)] pb-12 max-md:grid-cols-1">
          {items.map((p) => (
            <article
              key={p.id}
              className="group flex flex-col overflow-hidden rounded-xl border border-divider bg-surface transition-[border-color,transform,box-shadow] duration-[180ms] hover:-translate-y-1 hover:border-divider-strong hover:shadow-[0_16px_40px_rgba(0,0,0,0.3)]"
            >
              <div className="relative aspect-[4/3] overflow-hidden bg-porcelain-soft">
                <img
                  src={p.imageUrl}
                  alt={p.title}
                  loading="lazy"
                  width="200"
                  height="200"
                  className="h-full w-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
                />
                <button
                  type="button"
                  className="absolute top-3 right-3 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-divider bg-surface/90 text-charcoal transition-colors hover:border-error hover:bg-error hover:text-white"
                  onClick={(e) => removeItem(e, p.id)}
                  aria-label={`Remove ${p.title} from wishlist`}
                >
                  <AnimatedIcon name="close" size={20} />
                </button>
              </div>

              <div className="flex flex-1 flex-col gap-3 p-5">
                <span className="text-[0.68rem] font-semibold uppercase tracking-[0.1em] text-charcoal-mute">
                  {p.title.split(' ')[0]}
                </span>
                <h3 className="m-0 line-clamp-2 text-base font-semibold leading-snug text-charcoal">{p.title}</h3>
                <p className="m-0 line-clamp-2 text-sm leading-relaxed text-charcoal-soft">{p.description}</p>

                <div className="mt-auto flex items-center justify-between pt-2">
                  <span
                    className={`rounded-full px-2 py-1 text-xs font-medium ${
                      p.stock === 0
                        ? 'bg-error/15 text-error-text'
                        : 'bg-success/15 text-ok-text'
                    }`}
                  >
                    {p.stock === 0 ? 'Out of Stock' : `In stock · ${p.stock}`}
                  </span>
                  <span className="text-lg font-bold text-charcoal">{formatPrice(p.price)}</span>
                </div>

                <div className="mt-1 flex flex-col gap-3">
                  <button
                    type="button"
                    className="btn btn--primary btn--large w-full"
                    onClick={(e) => addToCart(e, p)}
                    disabled={p.stock === 0}
                    aria-label={`Add ${p.title} to cart`}
                  >
                    {p.stock === 0 ? 'Unavailable' : 'Add to Cart'}
                  </button>
                  <button
                    type="button"
                    className="btn btn--ghost btn--large w-full"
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

      <footer className="mx-auto max-w-[1440px] px-[clamp(24px,5vw,60px)] pt-8 text-center">
        <button type="button" className="btn btn--primary btn--large" onClick={continueShopping}>
          <AnimatedIcon name="arrow" size={18} />
          Continue Shopping
        </button>
      </footer>
    </main>
  );
}