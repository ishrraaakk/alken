import { useEffect, useId, useRef, useState } from 'react';
import { CartState } from '../lib/cart';
import { formatPrice } from '../lib/format';

export default function ProductQuickView({ product, isOpen, onClose, onViewCart }) {
  const titleId = useId();
  const closeRef = useRef(null);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    if (!isOpen || !product) return;
    setQty(1);
    setAdded(false);
    const t = window.setTimeout(() => closeRef.current?.focus(), 40);
    return () => window.clearTimeout(t);
  }, [isOpen, product?.id]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    document.body.classList.add('is-locked');
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.classList.remove('is-locked');
    };
  }, [isOpen, onClose]);

  if (!isOpen || !product) return null;

  const maxQty = Math.max(0, product.stock);
  const canAdd = maxQty > 0 && CartState.qtyOf(product.id) < product.stock;

  const clampQty = (n) => Math.min(maxQty || 1, Math.max(1, n));

  const handleAdd = () => {
    if (!canAdd) return;
    const room = product.stock - CartState.qtyOf(product.id);
    const addQty = Math.min(qty, room);
    if (addQty <= 0) return;
    CartState.add(product.id, addQty);
    setAdded(true);
  };

  return (
    <div
      className="visible pointer-events-auto fixed inset-0 z-[600]"
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
    >
      <div
        className="absolute inset-0 bg-[rgba(26,26,30,0.42)] opacity-100"
        onClick={onClose}
      />
      <aside className="absolute top-0 right-0 z-[1] flex h-dvh w-[min(420px,92vw)] translate-x-0 flex-col border-l border-divider-strong bg-porcelain max-sm:w-screen">
        <div className="flex items-center justify-between border-b border-divider px-6 py-5">
          <h2 className="text-base font-bold uppercase tracking-[0.08em]" id={titleId}>
            Quick view
          </h2>
          <button
            ref={closeRef}
            className="flex h-9 w-9 cursor-pointer items-center justify-center border-none bg-transparent p-0 text-xl text-charcoal transition-colors hover:text-accent"
            type="button"
            onClick={onClose}
            aria-label="Close quick view"
          >
            ×
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          <div className="relative mb-4 flex aspect-square items-center justify-center overflow-hidden rounded-md border border-divider bg-porcelain-soft p-6">
            <img
              src={product.imageUrl}
              alt={product.title}
              loading="lazy"
              className="h-full w-full object-contain"
            />
            <span className="absolute top-3 left-3 z-[2] rounded-full border border-divider bg-porcelain/85 px-2.5 py-1 text-[0.68rem] font-semibold uppercase tracking-[0.12em] text-accent">
              {product.category}
            </span>
            {product.stock > 0 && product.stock <= 10 && (
              <span className="absolute top-3.5 right-3.5 z-[2] rounded-full border border-warn-text/45 bg-porcelain/90 px-2.5 py-1 text-[0.68rem] font-bold uppercase tracking-[0.08em] text-warn-text">
                Low stock
              </span>
            )}
            {product.stock === 0 && (
              <span className="absolute top-3.5 right-3.5 z-[2] rounded-full border border-error/45 bg-porcelain/90 px-2.5 py-1 text-[0.68rem] font-bold uppercase tracking-[0.08em] text-error-text">
                Sold out
              </span>
            )}
          </div>

          <p className="m-0 mt-1 text-[0.7rem] uppercase tracking-[0.14em] text-charcoal-mute">{product.id}</p>
          <h3 className="mt-2 text-xl font-bold leading-tight tracking-[-0.02em] text-charcoal">{product.title}</h3>
          <p className="my-1 text-2xl font-bold text-charcoal">
            {formatPrice(product.price)}{' '}
            <span className="text-[0.78rem] font-medium tracking-[0.06em] text-charcoal-mute">BDT</span>
          </p>
          <p className="text-sm leading-relaxed text-charcoal-soft">{product.description}</p>
          <p className={`text-sm font-medium ${product.stock === 0 ? 'text-error-text' : 'text-ok-text'}`}>
            {product.stock === 0 ? 'Out of stock' : `${product.stock} in stock`}
          </p>

          <div className="mt-4 flex items-center justify-between gap-4 border-t border-divider pt-4">
            <span className="text-[0.72rem] font-bold uppercase tracking-[0.12em] text-charcoal-mute" id="qv-qty-label">
              Quantity
            </span>
            <div className="qty" role="group" aria-labelledby="qv-qty-label">
              <button
                type="button"
                aria-label="Decrease quantity"
                disabled={qty <= 1 || product.stock === 0}
                onClick={() => setQty((q) => clampQty(q - 1))}
              >
                −
              </button>
              <span aria-live="polite">{qty}</span>
              <button
                type="button"
                aria-label="Increase quantity"
                disabled={product.stock === 0 || qty >= maxQty}
                onClick={() => setQty((q) => clampQty(q + 1))}
              >
                +
              </button>
            </div>
          </div>
        </div>

        <div className="border-t border-divider-strong bg-surface px-6 py-5">
          {!added ? (
            <button
              type="button"
              className="btn--checkout"
              disabled={!canAdd}
              onClick={handleAdd}
            >
              {product.stock === 0 ? 'Out of Stock' : `Add ${qty} to Cart`}
            </button>
          ) : (
            <div className="flex flex-col gap-3">
              <p className="m-0 font-semibold text-ok-text" role="status">
                Added to cart
              </p>
              <div className="grid grid-cols-2 gap-2.5">
                <button type="button" className="btn btn--ghost" onClick={onClose}>
                  Keep shopping
                </button>
                <button
                  type="button"
                  className="btn--checkout"
                  onClick={() => {
                    onClose();
                    onViewCart?.();
                  }}
                >
                  View cart
                </button>
              </div>
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}