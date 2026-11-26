import { useState } from 'react';
import { AuthDB } from '../lib/auth';

export default function SignIn({ onSignIn, onClose }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSignIn = () => {
    setError('');
    setLoading(true);
    AuthDB.signIn({ email, password })
      .then(() => {
        if (onSignIn) onSignIn();
        if (onClose) onClose();
      })
      .catch((e) => {
        setError(e.message || 'Invalid email or password');
        setLoading(false);
      });
  };

  return (
    <div
      className="fixed inset-0 z-[1200] grid place-items-center bg-porcelain/85 px-gutter py-10 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label="Sign in"
    >
      <div className="w-full max-w-md rounded-xl border border-divider-strong bg-surface p-7 shadow-[0_18px_40px_-18px_rgba(0,0,0,0.5)]">
        <h2 className="mb-5 text-2xl font-bold tracking-tight text-charcoal">Sign In</h2>
        {error && (
          <div className="mb-4 rounded-lg border border-error/40 bg-error/10 px-3.5 py-2.5 text-sm text-error-text" role="alert">
            <span>{error}</span>
          </div>
        )}
        <form
          className="flex flex-col gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            handleSignIn();
          }}
        >
          <div className="field">
            <label htmlFor="signin-email">Email</label>
            <input
              id="signin-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              required
            />
          </div>
          <div className="field">
            <label htmlFor="signin-password">Password</label>
            <input
              id="signin-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              required
            />
          </div>
          <button type="submit" className="btn btn--primary" disabled={loading}>
            {loading ? 'Signing in…' : 'Sign In'}
          </button>
          <p className="text-center text-sm text-charcoal-mute">
            Don&apos;t have an account?{' '}
            <button type="button" className="font-semibold text-accent underline underline-offset-2" onClick={onClose}>
              Continue as guest
            </button>
          </p>
        </form>
      </div>
    </div>
  );
}
