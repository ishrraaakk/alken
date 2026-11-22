import { useEffect, useState } from 'react';
import { CartState } from '../lib/cart';
import { AuthDB } from '../lib/auth';
import { ProductDB } from '../lib/database';
import AnimatedIcon from './AnimatedIcon';

export default function Checkout({ isOpen, onClose }) {
  const formatPrice = (n) => '$' + n.toLocaleString('en-US', { minimumFractionDigits: 0 });
  const [justPlaced, setJustPlaced] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isOpen) { setJustPlaced(null); setLoading(false); return; }
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    document.body.classList.add('is-locked');
    return () => { document.removeEventListener('keydown', onKey); document.body.classList.remove('is-locked'); };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const lines = CartState.details();
  const subtotal = CartState.subtotal();
  const shipping = subtotal >= 500 || subtotal === 0 ? 0 : 25;
  const total = subtotal + shipping;
  const user = AuthDB.currentUser();

  const signIn = () => AuthDB.signIn({ email: 'demo@crouton-alpha.example', password: 'demo1234' });

  const placeOrder = () => {
    if (!AuthDB.isAuthed()) {
      AuthDB.signIn({ email: 'demo@crouton-alpha.example', password: 'demo1234' }).catch((e) => setJustPlaced(e.message));
      return;
    }
    const order = AuthDB.placeOrder({
      items: lines.map((l) => ({ id: l.id, qty: l.qty })),
      subtotal, total,
      shipping: user?.shipping || { firstName: '', lastName: '', email: user?.email || '', phone: user?.phone || '', address: '', city: '', zip: '', country: '' },
    });
    CartState.clear();
    setJustPlaced(order);
    setLoading(false);
  };

  return (
    <div className="checkout is-open" role="dialog" aria-modal="true" aria-labelledby="checkout-title">
      <div className="checkout__bar">
        <span className="brand" aria-hidden="true">ALKEN</span>
        <button type="button" className="checkout__back" onClick={onClose}><AnimatedIcon name="arrowLeft" size={16} /> Back to Cart</button>
        <div className="checkout__steps">
          <span className="checkout__step"><span className="checkout__step-dot">1</span> Details</span>
          <span className="checkout__step-sep" />
          <span className="checkout__step"><span className="checkout__step-dot">2</span> Payment</span>
        </div>
      </div>

      {justPlaced && (
        <div className="success is-open">
          <div className="success__card">
            <div className="success__mark" aria-hidden="true"><AnimatedIcon name="check" size={28} color="#1BBBC5" /></div>
            <h3 className="success__title">Order Received</h3>
            <p className="success__order">Order {justPlaced.orderId}</p>
            <p className="success__body">Thank you — your order is confirmed. A receipt was sent to your inbox and the ALKEN team will ship within one business day.</p>
            <div className="dash__actions" style={{ justifyContent: 'center' }}>
              <button type="button" className="btn btn--primary btn--large" onClick={onClose}>Continue Shopping</button>
            </div>
          </div>
        </div>
      )}

      {!justPlaced && (
        <div className="checkout__body">
          {lines.length === 0 ? (
            <section>
              <h2 className="checkout__heading" id="checkout-title">Checkout</h2>
              <p className="checkout__sub">Your cart is empty.</p>
              <button type="button" className="btn btn--primary btn--large" onClick={onClose}>Back to Cart</button>
            </section>
          ) : !AuthDB.isAuthed() ? (
            <section>
              <h2 className="checkout__heading" id="checkout-title">Checkout</h2>
              <p className="checkout__sub">Sign in to place your order. Demo account: demo@crouton-alpha.example / demo1234</p>
              <div className="checkout__actions">
                <button type="button" className="btn btn--primary btn--large" onClick={signIn}>Sign In as Demo User</button>
                <button type="button" className="btn btn--ghost btn--large" onClick={onClose}>Back to Cart</button>
              </div>
              {justPlaced && <p className="field__error" style={{ marginTop: '1rem' }}>{justPlaced}</p>}
            </section>
          ) : loading ? (
            <section>
              <h2 className="checkout__heading">Placing your order…</h2>
              <p className="checkout__sub">Verifying stock and contacting our store.</p>
            </section>
          ) : (
            <section>
              <h2 className="checkout__heading" id="checkout-title">Checkout</h2>
              <p className="checkout__sub">Sign-in detected — placing your order under <strong>{user?.name}</strong>.</p>
              <button type="button" className="btn btn--primary btn--large" onClick={placeOrder} disabled={lines.length === 0}>
                Place Order · {formatPrice(total)}
              </button>
              <button type="button" className="btn btn--ghost btn--large" onClick={onClose}>Cancel</button>
            </section>
          )}
        </div>
      )}

      <div className="checkout__summary">
        <h3>Order Summary</h3>
        {lines.map((l) => (
          <div key={l.id} className="summary-item">
            <span className="summary-item__name">{l.title}<span> × {l.qty}</span></span>
            <span>{formatPrice(l.lineTotal)}</span>
          </div>
        ))}
        <div className="summary-line"><span>Subtotal</span><span>{formatPrice(subtotal)}</span></div>
        <div className="summary-line"><span>Shipping</span><span>{shipping === 0 ? 'Free' : formatPrice(shipping)}</span></div>
        <div className="summary-total"><span>Total</span><span>{formatPrice(total)}</span></div>
      </div>
    </div>
  );
}
