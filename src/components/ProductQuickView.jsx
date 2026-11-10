import { useEffect, useId, useRef, useState } from 'react';
import { CartState } from '../lib/cart';

function formatPrice(n) {
  return '$' + n.toLocaleString('en-US', { minimumFractionDigits: 0 });
}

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
    <div className="qv drawer is-open" role="dialog" aria-modal="true" aria-labelledby={titleId}>
      <div className="drawer__scrim" onClick={onClose} />
      <aside className="drawer__panel qv__panel">
        <div className="drawer__header">
          <h2 className="drawer__title" id={titleId}>Quick view</h2>
          <button
            ref={closeRef}
            className="drawer__close"
            type="button"
            onClick={onClose}
            aria-label="Close quick view"
          >
            ×
          </button>
        </div>

        <div className="qv__body">
          <div className="qv__media">
            <img src={product.imageUrl} alt={product.title} loading="lazy" />
            <span className="qv__category">{product.category}</span>
            {product.stock > 0 && product.stock <= 10 && (
              <span className="product-card__badge product-card__badge--low">Low stock</span>
            )}
            {product.stock === 0 && (
              <span className="product-card__badge product-card__badge--out">Sold out</span>
            )}
          </div>

          <p className="qv__sku">{product.id}</p>
          <h3 className="qv__title">{product.title}</h3>
          <p className="qv__price">{formatPrice(product.price)} <span>USD</span></p>
          <p className="qv__desc">{product.description}</p>
          <p className={`qv__stock ${product.stock === 0 ? 'qv__stock--out' : ''}`}>
            {product.stock === 0 ? 'Out of stock' : `${product.stock} in stock`}
          </p>

          <div className="qv__qty-row">
            <span className="qv__qty-label" id="qv-qty-label">Quantity</span>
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

        <div className="qv__footer">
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
            <div className="qv__confirm">
              <p className="qv__confirm-text" role="status">Added to cart</p>
              <div className="qv__confirm-actions">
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
