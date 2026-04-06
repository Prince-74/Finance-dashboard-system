import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [showSlowNotice, setShowSlowNotice] = useState(false);

  useEffect(() => {
    if (!busy) return;

    const timer = window.setTimeout(() => {
      setShowSlowNotice(true);
    }, 7000);

    return () => window.clearTimeout(timer);
  }, [busy]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setShowSlowNotice(false);
    setBusy(true);
    try {
      await register(name, email, password);
      navigate('/records', { replace: true });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Registration failed';
      if (/network|failed to fetch|cors/i.test(msg)) {
        setShowSlowNotice(true);
      }
      setError(err instanceof Error ? err.message : 'Registration failed');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="app-shell">
      <div className="card auth-card">
        <h1>Create account</h1>
        <p className="muted">
          New accounts are <strong>viewers</strong>. An admin can promote your role.
        </p>
        <p className="muted">
          Already have an account? <Link to="/login">Sign in</Link>
        </p>
        {error && <div className="error-banner">{error}</div>}
        {showSlowNotice && (
          <div className="info-banner">
            Backend may be sleeping on Render free tier. Please wait 20-60 seconds and retry.
          </div>
        )}
        <form onSubmit={handleSubmit}>
          <div className="row">
            <label htmlFor="name">Name</label>
            <input id="name" value={name} onChange={(e) => setName(e.target.value)} required />
          </div>
          <div className="row">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div className="row">
            <label htmlFor="password">Password (min 6)</label>
            <input
              id="password"
              type="password"
              autoComplete="new-password"
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          <button type="submit" className="btn-primary" disabled={busy}>
            {busy ? 'Creating…' : 'Register'}
          </button>
        </form>
      </div>
    </div>
  );
}
