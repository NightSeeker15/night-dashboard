import { useAuth } from './AuthContext';
import UpgradeButton from './Upgrade';

const NAV = [
  { id: 'dashboard',  label: 'Dashboard',  icon: GridIcon },
  { id: 'agents',     label: 'Agents',     icon: CpuIcon },
  { id: 'tasks',      label: 'Tasks',      icon: ListIcon },
  { id: 'scoreboard', label: 'Scoreboard', icon: TrophyIcon },
];

const PRO_NAV = [
  { id: 'history',  label: 'Task History', icon: ClockIcon },
  { id: 'retrain',  label: 'Retrain Logs', icon: RefreshIcon },
];

export default function Sidebar({ page, setPage, coordinator }) {
  const { user, logout, isPro, isOwner } = useAuth();

  const planLabel = isOwner ? 'OWNER' : isPro ? 'PRO' : 'FREE';
  const planColor = isOwner ? 'var(--amber)' : isPro ? 'var(--green)' : 'var(--muted)';

  return (
    <div className="sidebar">
      <div className="sidebar-logo">
        <div className="logo-mark">
          <div className="logo-pulse" />
          NIGHT
        </div>
        <div className="coord-info">
          {coordinator ? (
            <>{coordinator.hostname}<br />uptime {fmtUp(coordinator.uptime)}</>
          ) : 'connecting...'}
        </div>
      </div>

      <nav className="nav">
        <div className="nav-section-label">System</div>
        {NAV.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            className={`nav-item ${page === id ? 'active' : ''}`}
            onClick={() => setPage(id)}
          >
            <Icon />{label}
          </button>
        ))}

        <div className="nav-section-label" style={{ marginTop: 12 }}>Pro</div>
        {PRO_NAV.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            className={`nav-item ${page === id ? 'active' : ''}`}
            onClick={() => setPage(id)}
            style={{ opacity: isPro ? 1 : 0.4 }}
          >
            <Icon />{label}
            {!isPro && (
              <span style={{ marginLeft: 'auto', fontSize: 9, color: 'var(--amber)' }}>PRO</span>
            )}
          </button>
        ))}
      </nav>

      {/* upgrade banner for free users */}
      {!isPro && (
        <div style={{ padding: '12px 12px 0' }}>
          <div style={{
            background: 'var(--green-dim)',
            border: '1px solid rgba(29,158,117,0.2)',
            borderRadius: 8,
            padding: '12px',
            marginBottom: 12,
          }}>
            <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--green)', marginBottom: 4 }}>
              Upgrade to Pro
            </div>
            <div style={{ fontSize: 10, color: 'var(--muted)', marginBottom: 10, lineHeight: 1.6 }}>
              Task history, retrain logs, and multi-system support.
            </div>
            <UpgradeButton />
          </div>
        </div>
      )}

      <div className="sidebar-footer">
        <div style={{ marginBottom: 4, fontSize: 11 }}>
          {user?.email}
        </div>
        <div style={{ marginBottom: 6 }}>
          <span style={{ fontSize: 10, color: planColor, fontWeight: 600 }}>{planLabel}</span>
        </div>
        <button
          onClick={logout}
          style={{
            background: 'none', border: 'none',
            color: 'var(--muted)', fontFamily: 'var(--mono)',
            fontSize: 10, cursor: 'pointer', padding: 0,
          }}
        >
          sign out →
        </button>
      </div>
    </div>
  );
}

function fmtUp(s) {
  if (!s) return '—';
  const d = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600);
  return d > 0 ? `${d}d ${h}h` : `${h}h`;
}

function GridIcon()    { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg> }
function CpuIcon()     { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><rect x="7" y="7" width="10" height="10" rx="1"/><path d="M9 3v4M15 3v4M9 17v4M15 17v4M3 9h4M17 9h4M3 15h4M17 15h4"/></svg> }
function ListIcon()    { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><circle cx="3" cy="6" r="1" fill="currentColor"/><circle cx="3" cy="12" r="1" fill="currentColor"/><circle cx="3" cy="18" r="1" fill="currentColor"/></svg> }
function TrophyIcon()  { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M6 3h12M8 3v6a4 4 0 0 0 8 0V3"/><path d="M6 9H4a2 2 0 0 0 0 4h2M18 9h2a2 2 0 0 0 0 4h-2"/><path d="M12 13v5M9 21h6"/></svg> }
function ClockIcon()   { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15 15"/></svg> }
function RefreshIcon() { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg> }
