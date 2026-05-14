import { useAuth } from './AuthContext';
import { rankLabel, statusColor, formatUptime, timeAgo } from './utils';

export default function DashboardPage({ agents, tasks, coordinator }) {
  const { isPro } = useAuth();

  const online  = agents.filter(a => a.status === 'online').length;
  const inFlight = tasks.filter(t => t.status === 'running').length;
  const totalSims = coordinator?.total_sims ?? 0;
  const aiScore   = coordinator?.ai_score ?? 0;

  const activeTasks  = tasks.filter(t => t.status !== 'complete').slice(0, 3);
  const recentTasks  = tasks.filter(t => t.status === 'complete').slice(0, 1);
  const displayTasks = [...activeTasks, ...recentTasks].slice(0, 4);

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">Dashboard</div>
          <div className="page-sub">NIGHT · AI Security Training System</div>
        </div>
      </div>

      <div className="metrics">
        <div className="metric-card">
          <div className="metric-label">Agents online</div>
          <div className={`metric-value ${online === agents.length ? 'green' : 'amber'}`}>{online} / {agents.length}</div>
          <div className="metric-sub">devices connected</div>
        </div>
        <div className="metric-card">
          <div className="metric-label">Tasks in-flight</div>
          <div className="metric-value">{inFlight}</div>
          <div className="metric-sub">currently running</div>
        </div>
        <div className="metric-card">
          <div className="metric-label">Simulations run</div>
          <div className="metric-value">{totalSims.toLocaleString()}</div>
          <div className="metric-sub">total lifetime</div>
        </div>
        <div className="metric-card">
          <div className="metric-label">AI score</div>
          <div className={`metric-value ${aiScore >= 80 ? 'green' : aiScore >= 60 ? 'amber' : 'red'}`}>
            {aiScore.toFixed(1)}
          </div>
          <div className="metric-sub">latest eval</div>
        </div>
        <div className="metric-card">
          <div className="metric-label">Coordinator uptime</div>
          <div className="metric-value" style={{ fontSize: 18 }}>{formatUptime(coordinator?.uptime)}</div>
          <div className="metric-sub">{coordinator?.hostname}</div>
        </div>
      </div>

      <div className="section-label">Active tasks</div>
      <div className="tasks-grid">
        {displayTasks.map((task, i) => {
          const isLocked = !isPro && task.status === 'complete' && i === 3;
          const agent = null;
          const pct = task.total > 0 ? Math.round((task.progress / task.total) * 100) : 0;
          const barColor = task.status === 'running' ? 'var(--green)' : task.status === 'queued' ? 'var(--amber)' : 'var(--muted)';

          return (
            <div key={task.id} className={`task-card ${isLocked ? 'paywall' : ''}`}>
              <div className="task-top">
                <span className="task-id">{task.id}</span>
                <span className={`task-status ts-${task.status}`}>{task.status}</span>
              </div>
              <div className="task-name">{task.name}</div>
              <div className="task-agent">
                → {task.agent_id ? task.agent_id : 'waiting for agent'} · {timeAgo(task.created_at)}
              </div>
              <div className="task-progress-row">
                <span>Progress</span>
                <span>{task.progress.toLocaleString()} / {task.total.toLocaleString()}</span>
              </div>
              <div className="task-bar-wrap">
                <div className="task-bar-fill" style={{ width: `${pct}%`, background: barColor }} />
              </div>
              {isLocked && (
                <div className="paywall-overlay">
                  <div className="paywall-lock">🔒</div>
                  <div className="paywall-text">Pro feature</div>
                  <div className="paywall-sub">Task history & retrain logs</div>
                  <button className="upgrade-btn">Upgrade to Pro</button>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="section-label">Top agents</div>
      <div className="table-wrap" style={{ marginBottom: 28 }}>
        <table className="data-table">
          <thead>
            <tr>
              <th>Agent</th>
              <th>CPU</th>
              <th>RAM free</th>
              <th>Latency</th>
              <th>Score</th>
            </tr>
          </thead>
          <tbody>
            {agents.slice(0, 4).map(a => {
              const rank = rankLabel(a.ranking_score);
              const cpuColor = a.cpu_util > 80 ? 'var(--red)' : a.cpu_util > 60 ? 'var(--amber)' : 'var(--green)';
              return (
                <tr key={a.id}>
                  <td>
                    <div className="agent-cell">
                      <div className="status-dot" style={{ background: statusColor(a.status) }} />
                      <div>
                        <div className="agent-name">{a.name} <span className={`rank-badge ${rank.cls}`}>{rank.label}</span></div>
                        <div className="agent-host">{a.hostname} · {a.os}</div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div className="bar-wrap">
                        <div className="bar-fill" style={{ width: `${a.cpu_util}%`, background: cpuColor }} />
                      </div>
                      <span style={{ fontSize: 11, color: 'var(--muted)' }}>{a.cpu_util}%</span>
                    </div>
                  </td>
                  <td style={{ color: 'var(--muted)', fontSize: 12 }}>{a.ram_free_gb ? `${a.ram_free_gb} GB` : '—'}</td>
                  <td style={{ color: 'var(--muted)', fontSize: 12 }}>{a.latency_ms != null ? `${a.latency_ms} ms` : '—'}</td>
                  <td style={{ fontWeight: 600, color: a.ranking_score > 0 ? 'var(--text)' : 'var(--muted)' }}>{a.ranking_score || '—'}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="section-label">Discord webhook</div>
      <div className="webhook-row">
        <div className="webhook-icon">🔔</div>
        <div>
          <div className="webhook-title">NIGHT updates · #ai-training</div>
          <div className="webhook-sub">
            Last push: {tasks.find(t => t.status === 'running')?.id ?? 'none'} checkpoint · AI score {aiScore.toFixed(1)}
          </div>
        </div>
        <div className="webhook-live">● LIVE</div>
      </div>
    </div>
  );
}
