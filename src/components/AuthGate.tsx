'use client';

import { FormEvent, ReactNode, useEffect, useRef, useState } from 'react';
import { Lock, LogOut, ArrowRight } from 'lucide-react';

type AuthGateProps = {
  title: string;
  subtitle: string;
  children: ReactNode;
  onAuthenticated?: () => void;
};

export default function AuthGate({ title, subtitle, children, onAuthenticated }: AuthGateProps) {
  const [authenticated, setAuthenticated] = useState(false);
  const [checking, setChecking] = useState(true);
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const notifiedAuthenticated = useRef(false);

  useEffect(() => {
    fetch('/api/auth')
      .then((res) => res.json())
      .then((data) => setAuthenticated(Boolean(data.authenticated)))
      .catch(() => setAuthenticated(false))
      .finally(() => setChecking(false));
  }, []);

  useEffect(() => {
    if (!authenticated || notifiedAuthenticated.current) return;

    notifiedAuthenticated.current = true;
    onAuthenticated?.();
  }, [authenticated, onAuthenticated]);

  const handleLogin = async (event: FormEvent) => {
    event.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });

      if (!res.ok) {
        throw new Error('Wrong password');
      }

      setAuthenticated(true);
      setPassword('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await fetch('/api/auth', { method: 'DELETE' });
    notifiedAuthenticated.current = false;
    setAuthenticated(false);
  };

  if (checking) {
    return (
      <div style={{ textAlign: 'center', marginTop: '4rem', color: 'var(--text-muted)' }}>
        Checking access...
      </div>
    );
  }

  if (!authenticated) {
    return (
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div className="glass-panel auth-panel">
          <div className="auth-icon">
            <Lock size={24} />
          </div>
          <h1 className="auth-title">{title}</h1>
          <p className="auth-subtitle">{subtitle}</p>

          <form onSubmit={handleLogin} className="auth-form">
            <input
              type="password"
              required
              placeholder="Admin password"
              className="input-field"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? 'Checking...' : (
                <>Unlock <ArrowRight size={18} /></>
              )}
            </button>
            {error && <div className="form-error">{error}</div>}
          </form>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="session-actions">
        <button type="button" className="copy-btn" onClick={handleLogout}>
          <LogOut size={16} /> Sign out
        </button>
      </div>
      {children}
    </>
  );
}
