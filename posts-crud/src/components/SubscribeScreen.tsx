import { useState } from 'react';
import * as authApi from '../api/auth';
import './SubscribeScreen.scss';

type Props = {
  username: string;
  onSubscribed: () => void;
};

export default function SubscribeScreen({ username, onSubscribed }: Props) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [card, setCard] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const validate = (): string | null => {
    if (!name.trim()) return 'Full name is required';
    if (!email.includes('@')) return 'Enter a valid email address';
    if (!/^\d{6}$/.test(card)) return 'Card number must be exactly 6 digits';
    return null;
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const err = validate();
    if (err) { setError(err); return; }

    setLoading(true);
    setError(null);
    try {
      await authApi.subscribe(parseInt(card, 10));
      onSubscribed();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Subscription failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="subscribe-screen">
      <div className="subscribe-card">
        <div className="subscribe-card__brand">
          <h1 className="subscribe-card__logo">SHOWME</h1>
        </div>

        <div className="subscribe-card__welcome">
          <h2>Welcome, {username}!</h2>
          <p>Choose a plan and start watching unlimited movies and series.</p>
        </div>

        <div className="subscribe-plan">
          <div className="subscribe-plan__badge">Most Popular</div>
          <div className="subscribe-plan__name">Standard Plan</div>
          <div className="subscribe-plan__price">$9.99<span>/month</span></div>
          <ul className="subscribe-plan__features">
            <li>Unlimited movies &amp; series</li>
            <li>HD &amp; Ultra HD streaming</li>
            <li>Watch on any device</li>
          </ul>
        </div>

        <form className="subscribe-form" onSubmit={submit}>
          <label className="subscribe-field">
            <span>Full Name</span>
            <input
              type="text"
              value={name}
              onChange={e => setName(e.target.value)}
              disabled={loading}
              placeholder="John Doe"
              autoFocus
            />
          </label>

          <label className="subscribe-field">
            <span>Email Address</span>
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              disabled={loading}
              placeholder="john@example.com"
            />
          </label>

          <label className="subscribe-field">
            <span>Card Number</span>
            <input
              type="number"
              value={card}
              onChange={e => {
                const val = e.target.value.slice(0, 6);
                setCard(val);
              }}
              disabled={loading}
              placeholder="6-digit number"
              min={100000}
              max={999999}
            />
            <span className="subscribe-field__hint">Demo only — 6 digits, no real payment processed</span>
          </label>

          {error && <div className="subscribe-error">{error}</div>}

          <button className="btn btn--primary subscribe-submit" type="submit" disabled={loading}>
            {loading ? <span className="spinner" /> : 'Start Watching'}
          </button>
        </form>
      </div>
    </div>
  );
}
