import { useState } from 'react';
import { AuthDB } from '../lib/auth';
import AnimatedIcon from '../components/AnimatedIcon';
import { formatPrice } from '../lib/format';

const SHELL = 'grid min-h-[calc(100dvh-var(--nav-height))] place-items-center bg-porcelain px-gutter py-[var(--space-block)]';
const CARD = 'w-[min(880px,100%)] border border-divider bg-surface p-[clamp(2rem,5vw,3.5rem)]';
const CARD_DASH = 'w-[min(1080px,100%)] border border-divider bg-surface p-[clamp(2rem,5vw,3.5rem)] max-[860px]:px-4';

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

  const tabClass = (active) =>
    `flex-1 border-b-2 px-2 py-[0.9rem] text-[var(--text-body-sm)] font-semibold tracking-[0.1em] uppercase transition-colors duration-150 -mb-px ${
      active
        ? 'border-charcoal text-charcoal'
        : 'border-transparent text-charcoal-mute hover:text-charcoal'
    }`;

  if (user) {
    const orders = AuthDB.myOrders();
    const totalSpent = orders.reduce((s, o) => s + (o.total || 0), 0);

    return (
      <main className={SHELL} aria-labelledby="account-title">
        <div className={CARD_DASH}>
          <p className="mb-3 text-[var(--text-caption)] font-semibold tracking-[0.18em] uppercase text-charcoal-mute">Account Dashboard</p>
          <h2 className="mb-[0.6rem] text-[var(--text-h1)] font-bold tracking-[var(--tracking-display)]" id="account-title">Hello, {user.name}</h2>
          <p className="mb-9 max-w-[52ch] text-charcoal-soft">Your profile details and complete order history below are private to your account.</p>

          <div className="grid items-start gap-12 max-[860px]:grid-cols-1 min-[861px]:grid-cols-[300px_1fr]">
            <div>
              <div className="mb-5 border border-divider bg-surface p-[1.6rem]">
                <h3 className="mb-[1.1rem] text-[0.8rem] font-bold tracking-[0.12em] uppercase text-charcoal-mute">Account Details</h3>
                <div className="flex justify-between gap-4 border-b border-divider py-[0.55rem] text-[0.9rem] last:border-b-0"><span className="text-[0.82rem] text-charcoal-mute">User ID</span><strong className="break-all text-right font-semibold">{user.id}</strong></div>
                <div className="flex justify-between gap-4 border-b border-divider py-[0.55rem] text-[0.9rem] last:border-b-0"><span className="text-[0.82rem] text-charcoal-mute">Name</span><strong className="break-all text-right font-semibold">{user.name}</strong></div>
                <div className="flex justify-between gap-4 border-b border-divider py-[0.55rem] text-[0.9rem] last:border-b-0"><span className="text-[0.82rem] text-charcoal-mute">Email</span><strong className="break-all text-right font-semibold">{user.email}</strong></div>
                {user.phone && <div className="flex justify-between gap-4 border-b border-divider py-[0.55rem] text-[0.9rem] last:border-b-0"><span className="text-[0.82rem] text-charcoal-mute">Phone</span><strong className="break-all text-right font-semibold">{user.phone}</strong></div>}
                <div className="flex justify-between gap-4 py-[0.55rem] text-[0.9rem]"><span className="text-[0.82rem] text-charcoal-mute">Member since</span><strong className="break-all text-right font-semibold">{new Date(user.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</strong></div>
              </div>
              <div className="mb-6 grid grid-cols-2 gap-px border border-divider bg-divider max-[860px]:grid-cols-1">
                <div className="bg-surface p-[1.6rem]"><strong className="block text-[1.9rem] font-bold tracking-[var(--tracking-display)]">{orders.length}</strong><span className="text-[0.75rem] tracking-[0.12em] uppercase text-charcoal-mute">Orders</span></div>
                <div className="bg-surface p-[1.6rem]"><strong className="block text-[1.9rem] font-bold tracking-[var(--tracking-display)]">{formatPrice(totalSpent)}</strong><span className="text-[0.75rem] tracking-[0.12em] uppercase text-charcoal-mute">Lifetime spend</span></div>
              </div>
              <div className="mt-8 flex flex-wrap gap-3 max-[768px]:[&_.btn]:min-h-12 max-[768px]:[&_.btn]:w-full max-[768px]:[&_.btn]:justify-center">
                <button className="btn btn--primary btn--large" type="button" onClick={() => onNavigate('track-order')}>
                  <AnimatedIcon name="info" size={18} />
                  Track Order
                </button>
                <button className="btn btn--primary btn--large" type="button" onClick={() => onNavigate('home')}>Back to Store</button>
                <button className="btn btn--ghost btn--large" type="button" onClick={handleSignOut}>Sign Out</button>
              </div>
            </div>

            <div>
              <h3 className="mb-5 text-[0.8rem] font-bold tracking-[0.12em] uppercase text-charcoal-mute">Order History</h3>
              {orders.length === 0 ? (
                <div className="border border-dashed border-divider-strong px-6 py-10 text-center text-[var(--text-body-sm)] leading-[1.65] text-charcoal-mute">No orders yet for this account.<br />Shop the collection and complete checkout — your orders will appear here instantly.</div>
              ) : (
                <div className="flex flex-col gap-5">
                  {orders.map((o) => (
                    <div key={o.orderId} className="border border-divider bg-surface px-[1.6rem] py-[1.4rem]">
                      <div className="mb-[0.9rem] flex flex-wrap justify-between gap-4 border-b border-divider pb-[0.9rem]">
                        <div>
                          <div className="font-bold tracking-[0.04em]">{o.orderId}</div>
                          <div className="mt-[0.15rem] text-[0.82rem] text-charcoal-mute">{new Date(o.placedAt).toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' })}</div>
                        </div>
                        <span className="self-start rounded-full border border-charcoal px-3 py-[0.3rem] text-[0.68rem] font-bold tracking-[0.14em] uppercase">{o.status}</span>
                      </div>
                      {o.items.map((it) => (
                        <div key={it.id} className="flex justify-between gap-4 py-[0.4rem] text-[0.9rem] text-charcoal-soft">
                          <span><strong className="font-semibold text-charcoal">{it.title}</strong> × {it.qty}</span>
                          <span>{formatPrice(it.price * it.qty)}</span>
                        </div>
                      ))}
                      <div className="mt-2 flex justify-between border-t border-divider pt-[0.9rem] font-bold"><span>Order total</span><span>{formatPrice(o.total)}</span></div>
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
    <main className={SHELL} aria-labelledby="account-title">
      <div className={CARD}>
        <p className="mb-3 text-[var(--text-caption)] font-semibold tracking-[0.18em] uppercase text-charcoal-mute">ALKEN TECH SERVICES — Account</p>
        <h2 className="mb-[0.6rem] text-[var(--text-h1)] font-bold tracking-[var(--tracking-display)]" id="account-title">{authMode === 'signin' ? 'Welcome back' : 'Join the collection'}</h2>
        <p className="mb-9 max-w-[52ch] text-charcoal-soft">{authMode === 'signin' ? 'Sign in to view your profile, delivery details and order history.' : 'Create an account to track orders and check out faster. Orders are always linked to your account.'}</p>

        <div className="mb-9 flex gap-0 border-b border-divider-strong" role="tablist" aria-label="Account forms">
          <button type="button" className={tabClass(authMode === 'signin')} onClick={() => setAuthMode('signin')}>Sign In</button>
          <button type="button" className={tabClass(authMode === 'signup')} onClick={() => setAuthMode('signup')}>Create Account</button>
        </div>

        {error && (
          <div className="mb-6 block border border-error bg-error/10 px-4 py-[0.8rem] text-[0.9rem] text-error-text" role="alert">{error}</div>
        )}

        {authMode === 'signin' && (
          <form onSubmit={handleSignIn} noValidate>
            <div className="field"><label htmlFor="si-email">Email *</label><input id="si-email" type="email" autoComplete="email" required /></div>
            <div className="field"><label htmlFor="si-pass">Password *</label><input id="si-pass" type="password" autoComplete="current-password" required /></div>
            <div className="mt-2">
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
            <div className="mt-2">
              <button className="btn btn--primary btn--large" type="submit">Create Account</button>
            </div>
          </form>
        )}
      </div>
    </main>
  );
}