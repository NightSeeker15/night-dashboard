import { useState, useEffect, useRef, useCallback } from 'react';
import { useAuth } from './AuthContext';

// ── owner trigger config ───────────────────────────────────────────────────
const LOGO_CLICKS_REQUIRED = 10;
// Set your 7-character sequence here (letters/numbers, case-sensitive)
// Replace XXXXXXX with your actual sequence — this is the ONLY place it lives
const OWNER_SEQUENCE = 'nightaw'; // <-- replace with your 7 chars after download

export default function Login() {
  const { login, register, ownerLogin } = useAuth();
  const [mode, setMode]         = useState('login');
  const [email, setEmail]       = useState('');
  const [password, setPass]     = useState('');
  const [ownerKey, setOwnerKey] = useState('');
  const [coordUrl, setCoord]    = useState(() => localStorage.getItem('night_coordinator') || '');
  const [error, setError]       = useState('');
  const [loading, setLoading]   = useState(false);

  const logoClickCount  = useRef(0);
  const logoClickTimer  = useRef(null);
  const keyBuffer       = useRef('');
  const keyBufferTimer  = useRef(null);
  const [logoFlash, setLogoFlash] = useState(false);

  const handleLogoClick = useCallback(() => {
    logoClickCount.current += 1;
    if (logoClickTimer.current) clearTimeout(logoClickTimer.current);
    logoClickTimer.current = setTimeout(() => {
      logoClickCount.current = 0;
    }, 2000);

    if (logoClickCount.current >= LOGO_CLICKS_REQUIRED) {
      logoClickCount.current = 0;
      clearTimeout(logoClickTimer.current);
      setLogoFlash(true);
      setTimeout(() => setLogoFlash(false), 300);
      window.__nightAwaitingSequence = true;
    }
  }, []);

  useEffect(() => {
    function handleKey(e) {
      if (!window.__nightAwaitingSequence) return;
      if (!e.shiftKey) { keyBuffer.current = ''; return; }
      if (e.key.length !== 1) return;

      keyBuffer.current += e.key.toUpperCase();

      if (keyBufferTimer.current) clearTimeout(keyBufferTimer.current);
      keyBufferTimer.current = setTimeout(() => {
        keyBuffer.current = '';
      }, 3000);

      if (keyBuffer.current.length > OWNER_SEQUENCE.length) {
        keyBuffer.current = keyBuffer.current.slice(-OWNER_SEQUENCE.length);
      }

      if (keyBuffer.current === OWNER_SEQUENCE.toUpperCase()) {
        keyBuffer.current = '';
        window.__nightAwaitingSequence = false;
        clearTimeout(keyBufferTimer.current);
        setMode('owner');
        setError('');
      }
    }

    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (mode === 'owner') {
        await ownerLogin(ownerKey, coordUrl);
      } else if (mode === 'register') {
        await register(email, password, coordUrl);
      } else {
        await login(email, password, coordUrl);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="login-page">
      <div className="login-card">
        <div
          className="login-logo"
          onClick={handleLogoClick}
          style={{ cursor: 'default', userSelect: 'none', opacity: logoFlash ? 0.4 : 1, transition: 'opacity 0.1s' }}
        >
          <div className="logo-pulse" />
          NIGHT
        </div>

        <div style={{ display: 'flex', gap: 4, marginBottom: 24 }}>
          {['login', 'register'].map(m => (
            <button
              key={m}
              onClick={() => { setMode(m); setError(''); }}
              style={{
                flex: 1, padding: '7px 0', fontSize: 11,
                background: mode === m ? 'var(--green-dim)' : 'none',
                border: `1px solid ${mode === m ? 'rgba(29,158,117,0.4)' : 'var(--border)'}`,
                color: mode === m ? 'var(--green)' : 'var(--muted)',
                borderRadius: 6, fontFamily: 'var(--mono)', cursor: 'pointer',
                letterSpacing: '0.04em',
              }}
            >
              {m}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Coordinator URL</label>
            <input
              className="form-input"
              type="text"
              placeholder="http://192.168.1.x:8000"
              value={coordUrl}
              onChange={e => setCoord(e.target.value)}
            />
          </div>

          {mode === 'owner' ? (
            <div className="form-group">
              <label className="form-label" style={{ color: 'var(--green)' }}>Owner Key</label>
              <input
                className="form-input"
                type="password"
                placeholder="Enter owner key..."
                value={ownerKey}
                onChange={e => setOwnerKey(e.target.value)}
                autoFocus
                style={{ borderColor: 'rgba(29,158,117,0.4)' }}
              />
            </div>
          ) : (
            <>
              <div className="form-group">
                <label className="form-label">Email</label>
                <input
                  className="form-input"
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  autoFocus
                />
              </div>
              <div className="form-group">
                <label className="form-label">Password</label>
                <input
                  className="form-input"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={e => setPass(e.target.value)}
                />
              </div>
            </>
          )}

          <button className="login-btn" type="submit" disabled={loading}
            style={mode === 'owner' ? { background: 'var(--green)' } : {}}>
            {loading ? 'CONNECTING...' : mode === 'register' ? 'CREATE ACCOUNT →' : 'ACCESS SYSTEM →'}
          </button>
          {error && <div className="login-error">{error}</div>}
        </form>

        <div style={{ marginTop: 24, fontSize: 10, color: 'var(--muted)', textAlign: 'center', lineHeight: 1.8 }}>
          NIGHT · Distributed AI Orchestration<br />
          Enter your coordinator's IP to connect
        </div>
      </div>
    </div>
  );
}
