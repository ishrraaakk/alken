import { useState } from 'react';
import { AuthDB } from '../lib/auth';

export default function Account({ onNavigate }) {
  const [user, setUser] = useState(AuthDB.currentUser());
  const [authMode, setAuthMode] = useState('signin');
  const [error, setError] = useState('');

  const handleSignIn = (e) => {
    e.preventDefault();
    const email = e.target.querySelector('#si-email').value;
    const password = e.target.querySelector('#si-pass').value;
    try {
      const u = AuthDB.signIn({ email, password });
      setUser(u);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleSignUp = (e) => {
    e.preventDefault();
    const name = e.target.querySelector('#su-name').value;
    const email = e.target.querySelector('#su-email').value;
    const phone = e.target.querySelector('#su-phone').value;
    const password = e.target.querySelector('#su-pass').value;
    try {
      const u = AuthDB.signUp({ name, email, password, phone });
      setUser(u);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleSignOut = () => {
    AuthDB.signOut();
    setUser(null);
  };

  if (user) {
    const orders = AuthDB.myOrders();
    const totalSpent = orders.reduce((s, o) => s + (o.total || 0), 0);
    const formatPrice = (n) => '$' + n.toLocaleString('en-US', { minimumFractionDigits: 0 });

    return (
      <main className="account" aria-labelledby="account-title">
        <div className="account__card account__card--dashboard">
          <p className="account__eyebrow">Account Dashboard</p>
          <h2 className="account__title" id="account-title">Hello, {user.name}</h2>
          <p className="account__sub">Your profile details and complete order history below are private to your account.</p>

          <div className="dash__grid">
            <div>
              <div className="dash__panel" style={{ marginBottom: '1.25rem' }}>
                <h3>Account Details</h3>
                <div className="dash__row"><span>User ID</span><strong>{user.id}</strong></div>
                <div className="dash__row"><span>Name</span><strong>{user.name}</strong></div>
                <div className="dash__row"><span>Email</span><strong>{user.email}</strong></div>
                {user.phone && <div className="dash__row"><span>Phone</span><strong>{user.phone}</strong></div>}
                <div className="dash__row"><span>Member since</span><strong>{new Date(user.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</strong></div>
              </div>
              <div className="dash__stats" style={{ gridTemplateColumns: '1fr 1fr' }}>
                <div className="dash__stat"><strong>{orders.length}</strong><span>Orders</span></div>
                <div className="dash__stat"><strong>{formatPrice(totalSpent)}</strong><span>Lifetime spend</span></div>
              </div>
              <div className="dash__actions">
                <button className="btn btn--primary btn--large" type="button" onClick={() => onNavigate('track-order')}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                    <circle cx="12" cy="12" r="10"/>
                    <path d="M12 16v-4M12 8h.01"/>
                  </svg>
                  Track Order
                </button>
                <button className="btn btn--primary btn--large" type="button" onClick={() => onNavigate('home')}>Back to Store</button>
                <button className="btn btn--ghost btn--large" type="button" onClick={handleSignOut}>Sign Out</button>
              </div>
            </div>

            <div>
              <h3 style={{ fontSize: '0.8rem', fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--color-charcoal-mute)', marginBottom: '1.25rem' }}>Order History</h3>
              {orders.length === 0 ? (
                <div className="dash__empty">No orders yet for this account.<br />Shop the collection and complete checkout — your orders will appear here instantly.</div>
              ) : (
                <div className="order-grid">
                  {orders.map((o) => (
                    <div key={o.orderId} className="order-card">
                      <div className="order-card__head">
                        <div>
                          <div className="order-card__id">{o.orderId}</div>
                          <div className="order-card__date">{new Date(o.placedAt).toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' })}</div>
                        </div>
                        <span className="order-card__status">{o.status}</span>
                      </div>
                      {o.items.map((it) => (
                        <div key={it.id} className="order-item">
                          <span><strong>{it.title}</strong> × {it.qty}</span>
                          <span>{formatPrice(it.price * it.qty)}</span>
                        </div>
                      ))}
                      <div className="order-card__total"><span>Order total</span><span>{formatPrice(o.total)}</span></div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="account" aria-labelledby="account-title">
      <div className="account__card">
        <p className="account__eyebrow">ALKEN TECH SERVICES — Account</p>
        <h2 className="account__title" id="account-title">{authMode === 'signin' ? 'Welcome back' : 'Join the collection'}</h2>
        <p className="account__sub">{authMode === 'signin' ? 'Sign in to view your profile, delivery details and order history.' : 'Create an account to track orders and check out faster. Orders are always linked to your account.'}</p>

        <div className="account__tabs" role="tablist" aria-label="Account forms">
          <button type="button" className={`account__tab ${authMode === 'signin' ? 'account__tab--active' : ''}`} onClick={() => setAuthMode('signin')}>Sign In</button>
          <button type="button" className={`account__tab ${authMode === 'signup' ? 'account__tab--active' : ''}`} onClick={() => setAuthMode('signup')}>Create Account</button>
        </div>

        {error && <div className="account__error is-show" role="alert">{error}</div>}

        {authMode === 'signin' && (
          <form onSubmit={handleSignIn} noValidate>
            <div className="field"><label htmlFor="si-email">Email *</label><input id="si-email" type="email" autoComplete="email" required /></div>
            <div className="field"><label htmlFor="si-pass">Password *</label><input id="si-pass" type="password" autoComplete="current-password" required /></div>
            <div className="checkout__actions">
              <button className="btn btn--primary btn--large" type="submit">Sign In</button>
            </div>
          </form>
        )}

        {authMode === 'signup' && (
          <form onSubmit={handleSignUp} noValidate>
            <div className="field"><label htmlFor="su-name">Full name *</label><input id="su-name" type="text" autoComplete="name" required /></div>
            <div className="field"><label htmlFor="su-email">Email *</label><input id="su-email" type="email" autoComplete="email" required /></div>
            <div className="field"><label htmlFor="su-phone">Phone *</label><input id="su-phone" type="tel" autoComplete="tel" required /></div>
            <div className="field"><label htmlFor="su-pass">Password * (min. 8 characters)</label><input id="su-pass" type="password" autoComplete="new-password" required minLength="8" /></div>
            <div className="checkout__actions">
              <button className="btn btn--primary btn--large" type="submit">Create Account</button>
            </div>
          </form>
        )}
      </div>
    </main>
  );
}
