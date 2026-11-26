import { useState, useEffect, useRef } from 'react';
import { WishlistState } from '../wishlist';
import { ProductDB } from '../lib/database';
import { CartState } from '../lib/cart';
import AnimatedIcon from './AnimatedIcon';
import { formatPrice } from '../lib/format';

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

  if (!isOpen) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-[200] flex" role="dialog" aria-label="Wishlist">
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-[2px]"
        onClick={onClose}
      />
      <div
        className="pointer-events-auto absolute top-[92px] right-[clamp(24px,5vw,60px)] z-[201] flex max-h-[calc(100vh-92px-24px)] w-[min(420px,92vw)] flex-col overflow-hidden rounded-xl border border-divider bg-porcelain shadow-[0_24px_48px_rgba(0,0,0,0.5)]"
        ref={dropdownRef}
      >
        <header className="flex items-center justify-between border-b border-divider bg-surface px-5 py-4">
          <h3 className="text-base font-bold uppercase tracking-[0.04em] text-charcoal">Wishlist</h3>
          <button
            type="button"
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border-none bg-transparent text-charcoal-mute transition-[background,color] duration-[180ms] hover:bg-porcelain-soft hover:text-charcoal"
            onClick={onClose}
            aria-label="Close wishlist"
          >
            <AnimatedIcon name="close" size={20} />
          </button>
        </header>

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 px-8 py-12 text-center text-charcoal-mute">
            <AnimatedIcon name="emptyHeart" size={48} className="opacity-50" />
            <p className="m-0 text-[0.95rem]">Your wishlist is empty</p>
            <button
              type="button"
              className="btn btn--primary btn--sm"
              onClick={() => { onClose(); onNavigate('shop'); }}
            >
              Explore Products
            </button>
          </div>
        ) : (
          <>
            <ul className="m-0 flex-1 list-none overflow-y-auto p-0" role="list">
              {items.map((p) => (
                <li
                  key={p.id}
                  className="flex items-center gap-4 border-b border-divider px-5 py-4 transition-colors duration-[180ms] last:border-b-0 hover:bg-porcelain-soft"
                >
                  <img
                    className="h-14 w-14 shrink-0 rounded-md bg-porcelain-soft object-cover"
                    src={p.imageUrl}
                    alt={p.title}
                    loading="lazy"
                    width="56"
                    height="56"
                  />
                  <div className="flex min-w-0 flex-1 flex-col gap-1">
                    <span className="text-[0.68rem] font-semibold uppercase tracking-[0.1em] text-charcoal-mute">
                      {p.title.split(' ')[0]}
                    </span>
                    <h4 className="truncate text-sm font-medium leading-snug text-charcoal">{p.title}</h4>
                    <span className="text-sm font-bold text-charcoal">{formatPrice(p.price)}</span>
                  </div>
                  <div className="flex shrink-0 flex-col gap-2">
                    <button
                      type="button"
                      className="inline-flex cursor-pointer items-center justify-center whitespace-nowrap rounded-sm border-none bg-accent px-3 py-1.5 text-[0.7rem] font-semibold uppercase tracking-[0.06em] text-porcelain transition-[background,color] duration-[180ms] hover:bg-accent-hover hover:text-white"
                      onClick={(e) => addToCart(e, p)}
                      aria-label={`Add ${p.title} to cart`}
                    >
                      Add to Cart
                    </button>
                    <button
                      type="button"
                      className="inline-flex cursor-pointer items-center justify-center whitespace-nowrap rounded-sm border border-divider bg-surface px-3 py-1.5 text-[0.7rem] font-semibold uppercase tracking-[0.06em] text-charcoal transition-[background,color] duration-[180ms] hover:bg-error hover:text-white"
                      onClick={(e) => removeItem(e, p.id)}
                      aria-label={`Remove ${p.title} from wishlist`}
                    >
                      Remove
                    </button>
                  </div>
                </li>
              ))}
            </ul>
            <footer className="border-t border-divider bg-surface px-5 py-4">
              <button
                type="button"
                className="btn btn--primary w-full"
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