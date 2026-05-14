import { useState } from 'react';
import { useAuth } from './AuthContext';

export default function UpgradeButton({ style }) {
  const { getCheckoutUrl } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleUpgrade() {
    setLoading(true);
    setError('');
    try {
      const url = await getCheckoutUrl();
      // works in both browser and Electron
      if (window.__electron__) {
        window.open(url, '_blank');
      } else {
        window.location.href = url;
      }
    } catch (err) {
      setError('Could not open checkout. Is the backend running?');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={style}>
      <button
        onClick={handleUpgrade}
        disabled={loading}
        style={{
          width: '100%',
          padding: '9px 16px',
          background: 'linear-gradient(135deg, #1D9E75, #178a64)',
          border: 'none',
          borderRadius: 6,
          color: '#fff',
          fontFamily: 'var(--mono)',
          fontSize: 11,
          fontWeight: 600,
          letterSpacing: '0.06em',
          cursor: loading ? 'wait' : 'pointer',
          opacity: loading ? 0.7 : 1,
          transition: 'opacity 0.15s',
        }}
      >
        {loading ? 'OPENING...' : '⚡ UPGRADE TO PRO'}
      </button>
      {error && (
        <div style={{ fontSize: 10, color: 'var(--red)', marginTop: 6, textAlign: 'center' }}>
          {error}
        </div>
      )}
    </div>
  );
}
