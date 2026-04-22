import { useState } from 'react';
import * as auth from '../api/auth';
import './AuthScreen.scss';

type Mode = 'login' | 'register';

type Props = {
  onAuthenticated: (username: string, role: string, subscribed: boolean) => void;
};

export default function AuthScreen({ onAuthenticated }: Props) {
  const [mode, setMode] = useState<Mode>('login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const switchMode = (next: Mode) => {
    setMode(next);
    setUsername('');
    setPassword('');
    setConfirm('');
    setError(null);
  };

  const validate = (): string | null => {
    if (username.trim().length < 3) return 'Username must be at least 3 characters';
    if (password.length < 6) return 'Password must be at least 6 characters';
    if (mode === 'register' && password !== confirm) return 'Passwords do not match';
    return null;
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const err = validate();
    if (err) { setError(err); return; }

    setLoading(true);
    setError(null);
    try {
      const result = mode === 'login'
        ? await auth.login(username.trim(), password)
        : await auth.register(username.trim(), password);
      auth.storeSession(result);
      onAuthenticated(result.username, result.role, result.subscribed);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  };

  if (mode === 'register') {
    return (
      <div className="auth-screen">
        <div className="auth-card">
          <div className="auth-card__brand">
            <h1 className="auth-card__logo">SHOWME</h1>
            <p className="auth-card__tagline">Create your account</p>
          </div>

          <form className="auth-form" onSubmit={submit}>
            <label className="auth-field">
              <span>Username</span>
              <input
                type="text"
                autoComplete="username"
                value={username}
                onChange={e => setUsername(e.target.value)}
                disabled={loading}
                autoFocus
                placeholder="Choose a username"
              />
            </label>

            <label className="auth-field">
              <span>Password</span>
              <input
                type="password"
                autoComplete="new-password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                disabled={loading}
                placeholder="Choose a password"
              />
            </label>

            <label className="auth-field">
              <span>Confirm Password</span>
              <input
                type="password"
                autoComplete="new-password"
                value={confirm}
                onChange={e => setConfirm(e.target.value)}
                disabled={loading}
                placeholder="Repeat your password"
              />
            </label>

            {error && <div className="auth-error">{error}</div>}

            <button className="btn btn--primary auth-submit" type="submit" disabled={loading}>
              {loading ? 'Creating account…' : 'Create Account'}
            </button>
          </form>

          <p className="auth-switch">
            Already have an account?{' '}
            <button type="button" className="auth-switch__link" onClick={() => switchMode('login')}>
              Sign in
            </button>
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="auth-screen">
      <div className="auth-card">
        <div className="auth-card__brand">
          <h1 className="auth-card__logo">SHOWME</h1>
          <p className="auth-card__tagline">Sign in to continue watching</p>
        </div>

        <form className="auth-form" onSubmit={submit}>
          <label className="auth-field">
            <span>Username</span>
            <input
              type="text"
              autoComplete="username"
              value={username}
              onChange={e => setUsername(e.target.value)}
              disabled={loading}
              autoFocus
              placeholder="Enter your username"
            />
          </label>

          <label className="auth-field">
            <span>Password</span>
            <input
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              disabled={loading}
              placeholder="Enter your password"
            />
          </label>

          {error && <div className="auth-error">{error}</div>}

          <button className="btn btn--primary auth-submit" type="submit" disabled={loading}>
            {loading ? 'Signing in…' : 'Sign In'}
          </button>
        </form>

        <p className="auth-switch">
          Don't have an account?{' '}
          <button type="button" className="auth-switch__link" onClick={() => switchMode('register')}>
            Create one
          </button>
        </p>
      </div>
    </div>
  );
}
