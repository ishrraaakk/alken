import { useEffect, useState } from 'react';
import { CartState } from '../lib/cart';
import { AuthDB } from '../lib/auth';
import { ProductDB } from '../lib/database';
import AnimatedIcon from './AnimatedIcon';

export default function CartDrawer({ isOpen, onClose, onCheckout }) {
  const formatPrice = (n) => '$' + n.toLocaleString('en-US', { minimumFractionDigits: 0 });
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
  const user = AuthDB.currentUser();

  const handleIncrement = (id) => {
    const p = ProductDB.getById(id);
    const cur = CartState.qtyOf(id);
    if (p && cur < p.stock) CartState.setQty(id, cur + 1);
  };

  const itemCount = lines.reduce((s, l) => s + l.qty, 0);

  return (
    <div className={`drawer ${isOpen ? 'is-open' : ''}`} role="dialog" aria-modal="true" aria-labelledby="drawer-title">
      <div className="drawer__scrim" onClick={onClose} />
      <aside className="drawer__panel">
        <div className="drawer__header">
          <h2 className="drawer__title" id="drawer-title">Your Cart</h2>
          <button className="drawer__close" type="button" onClick={onClose} aria-label="Close cart">
            <AnimatedIcon name="close" size={20} />
          </button>
        </div>
        <div className="drawer__items" id="drawer-items">
          {lines.length === 0 ? (
            <div className="drawer__empty">
              <AnimatedIcon name="emptyCart" size={56} />
              <p>Your cart is empty.<br />Explore the catalog to find something minimal.</p>
            </div>
          ) : (
            lines.map((item) => (
              <div key={item.id} className="drawer-item">
                <img className="drawer-item__img" src={item.imageUrl} alt={item.title} loading="lazy" />
                <div style={{ minWidth: 0, flex: 1 }}>
                  <p className="drawer-item__name">{item.title}</p>
                  <p className="drawer-item__cat">{item.category} · {item.id}</p>
                  <div className="drawer-item__row">
                    <span className="qty">
                      <button type="button" aria-label={`Decrease quantity of ${item.title}`} onClick={() => CartState.setQty(item.id, CartState.qtyOf(item.id) - 1)}>−</button>
                      <span aria-live="polite">{item.qty}</span>
                      <button type="button" aria-label={`Increase quantity of ${item.title}`} onClick={() => handleIncrement(item.id)}>+</button>
                    </span>
                    <button type="button" className="drawer-item__remove" onClick={() => CartState.remove(item.id)}>Remove</button>
                    <strong className="drawer-item__price">{formatPrice(item.lineTotal)}</strong>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
        <div className="drawer__footer">
          <div className="summary-line"><span>Subtotal</span><span>{formatPrice(subtotal)}</span></div>
          <div className="summary-line"><span>Shipping</span><span>{shipping === 0 ? 'Free' : formatPrice(shipping)}</span></div>
          <div className="summary-total"><span>Total</span><span>{formatPrice(total)}</span></div>
          <button className="btn--checkout" type="button" disabled={lines.length === 0} onClick={onCheckout}>
            Proceed to Checkout
          </button>
          <p className="drawer__note">Free premium shipping over $500 &amp; lifetime repair on every good.</p>
        </div>
      </aside>
    </div>
  );
}
