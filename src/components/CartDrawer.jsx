import { useEffect, useState } from 'react';
import { CartState } from '../lib/cart';
import { ProductDB } from '../lib/database';
import AnimatedIcon from './AnimatedIcon';
import { formatPrice } from '../lib/format';

export default function CartDrawer({ isOpen, onClose, onCheckout }) {
  const [, setTick] = useState(0);

  useEffect(() => {
    const unsub = CartState.subscribe(() => setTick((t) => t + 1));
    return () => { unsub?.(); };
  }, []);

  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    if (isOpen) {
      document.addEventListener('keydown', onKey);
      document.body.classList.add('is-locked');
    } else {
      document.body.classList.remove('is-locked');
    }
    return () => { document.removeEventListener('keydown', onKey); document.body.classList.remove('is-locked'); };
  }, [isOpen, onClose]);

  const lines = CartState.details();
  const subtotal = CartState.subtotal();
  const shipping = subtotal >= 500 || subtotal === 0 ? 0 : 25;
  const total = subtotal + shipping;

  const handleIncrement = (id) => {
    const p = ProductDB.getById(id);
    const cur = CartState.qtyOf(id);
    if (p && cur < p.stock) CartState.setQty(id, cur + 1);
  };

  return (
    <div
      className={`fixed inset-0 z-[600] ${isOpen ? 'visible pointer-events-auto' : 'invisible pointer-events-none'}`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="drawer-title"
    >
      <div
        className={`absolute inset-0 bg-[rgba(26,26,30,0.42)] transition-opacity duration-[320ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isOpen ? 'opacity-100' : 'opacity-0'
        }`}
        onClick={onClose}
      />
      <aside
        className={`absolute top-0 right-0 z-[1] flex h-dvh w-[min(420px,92vw)] flex-col border-l border-divider-strong bg-porcelain transition-transform duration-[320ms] ease-[cubic-bezier(0.22,1,0.36,1)] max-sm:w-screen ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between border-b border-divider px-6 py-5">
          <h2 className="text-base font-bold uppercase tracking-[0.08em]" id="drawer-title">
            Your Cart
          </h2>
          <button
            className="flex h-9 w-9 cursor-pointer items-center justify-center border-none bg-transparent p-0 text-charcoal transition-colors hover:text-accent max-sm:h-11 max-sm:w-11"
            type="button"
            onClick={onClose}
            aria-label="Close cart"
          >
            <AnimatedIcon name="close" size={20} />
          </button>
        </div>
        <div className="flex flex-1 flex-col gap-3 overflow-y-auto px-6 py-5" id="drawer-items">
          {lines.length === 0 ? (
            <div className="py-12 text-center text-sm text-charcoal-mute">
              <AnimatedIcon name="emptyCart" size={56} />
              <p className="mt-3">
                Your cart is empty.
                <br />
                Explore the catalog to find something minimal.
              </p>
            </div>
          ) : (
            lines.map((item) => (
              <div
                key={item.id}
                className="drawer-item flex items-start gap-3.5 border-b border-divider py-2.5 last:border-b-0"
              >
                <img
                  className="h-[72px] w-[72px] shrink-0 border border-divider bg-porcelain-soft object-cover"
                  src={item.imageUrl}
                  alt={item.title}
                  loading="lazy"
                />
                <div className="min-w-0 flex-1">
                  <p className="mb-0.5 text-[0.95rem] font-semibold">{item.title}</p>
                  <p className="mb-2 text-[0.72rem] uppercase tracking-[0.12em] text-charcoal-mute">
                    {item.category} · {item.id}
                  </p>
                  <div className="flex items-center justify-between gap-3">
                    <span className="qty inline-flex shrink-0 items-center overflow-hidden rounded-full border border-divider-strong">
                      <button
                        type="button"
                        aria-label={`Decrease quantity of ${item.title}`}
                        onClick={() => CartState.setQty(item.id, CartState.qtyOf(item.id) - 1)}
                      >
                        −
                      </button>
                      <span aria-live="polite">{item.qty}</span>
                      <button
                        type="button"
                        aria-label={`Increase quantity of ${item.title}`}
                        onClick={() => handleIncrement(item.id)}
                      >
                        +
                      </button>
                    </span>
                    <button
                      type="button"
                      className="text-[0.78rem] font-medium tracking-[0.05em] text-charcoal-mute underline underline-offset-[3px] hover:text-error-text"
                      onClick={() => CartState.remove(item.id)}
                    >
                      Remove
                    </button>
                    <strong className="text-[0.95rem] font-bold">{formatPrice(item.lineTotal)}</strong>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
        <div className="border-t border-divider-strong bg-surface px-6 pt-5 pb-6">
          <div className="flex justify-between py-2 text-sm text-charcoal-soft">
            <span>Subtotal</span>
            <span>{formatPrice(subtotal)}</span>
          </div>
          <div className="flex justify-between py-2 text-sm text-charcoal-soft">
            <span>Shipping</span>
            <span>{shipping === 0 ? 'Free' : formatPrice(shipping)}</span>
          </div>
          <div className="mt-2 flex justify-between border-t border-divider-strong pt-4 text-lg font-bold">
            <span>Total</span>
            <span>{formatPrice(total)}</span>
          </div>
          <button className="btn--checkout" type="button" disabled={lines.length === 0} onClick={onCheckout}>
            Proceed to Checkout
          </button>
          <p className="mt-3 text-center text-[0.72rem] tracking-[0.04em] text-charcoal-mute">
            Free premium shipping over 500৳ &amp; lifetime repair on every good.
          </p>
        </div>
      </aside>
    </div>
  );
}