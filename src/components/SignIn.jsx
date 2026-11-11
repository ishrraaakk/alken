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
    <div className="signin-page" role="dialog" aria-modal="true" aria-label="Sign in">
      <div className="signin__card">
        <h2 className="signin__title">Sign In</h2>
        {error && (
          <div className="signin__error" role="alert">
            <span>{error}</span>
          </div>
        )}
        <form>
          <div>
            <label>Email</label>
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="Enter your email"
              required
            />
          </div>
          <div>
            <label>Password</label>
            <input
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="Enter your password"
              required
            />
          </div>
          <button type="button" className="btn btn--primary" onClick={handleSignIn} disabled={loading}>
            {loading ? 'Signing in…' : 'Sign In'}
          </button>
          <p className="form__footnote">
            Don't have an account? <button type="button" className="link" onClick={onClose}>Continue as guest</button>
          </p>
        </form>
      </div>
    </div>
  );
}