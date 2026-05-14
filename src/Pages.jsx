import { useAuth } from './AuthContext';
import { taskTypeLabel, timeAgo, rankLabel, statusColor } from './utils';

export function TasksPage({ tasks, agents }) {
  const { isPro } = useAuth();
  const agentMap = Object.fromEntries(agents.map(a => [a.id, a]));

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">Tasks</div>
          <div className="page-sub">{tasks.filter(t => t.status === 'running').length} running · {tasks.filter(t => t.status === 'queued').length} queued</div>
        </div>
      </div>

      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Task</th>
              <th>Type</th>
              <th>Agent</th>
              <th>Progress</th>
              <th>Status</th>
              <th>Created</th>
            </tr>
          </thead>
          <tbody>
            {tasks.map(task => {
              const isLocked = !isPro && task.status === 'complete';
              const pct = task.total > 0 ? Math.round((task.progress / task.total) * 100) : 0;
              const barColor = task.status === 'running' ? 'var(--green)' : task.status === 'queued' ? 'var(--amber)' : 'var(--muted)';
              const agent = task.agent_id ? agentMap[task.agent_id] : null;

              if (isLocked) {
                return (
                  <tr key={task.id} style={{ opacity: 0.3, filter: 'blur(2px)', pointerEvents: 'none' }}>
                    <td>{task.id}</td>
                    <td>████████████</td>
                    <td>████</td>
                    <td>████████</td>
                    <td>██%</td>
                    <td><span className="task-status ts-complete">complete</span></td>
                    <td>██h ago</td>
                  </tr>
                );
              }

              return (
                <tr key={task.id}>
                  <td style={{ fontSize: 11, color: 'var(--muted)', fontFamily: 'var(--mono)' }}>{task.id}</td>
                  <td style={{ fontWeight: 500, maxWidth: 200 }}>{task.name}</td>
                  <td style={{ fontSize: 11, color: 'var(--muted)' }}>{taskTypeLabel(task.type)}</td>
                  <td style={{ fontSize: 12, color: 'var(--muted)' }}>{agent ? agent.name : task.agent_id ?? '—'}</td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div className="bar-wrap" style={{ width: 60 }}>
                        <div className="bar-fill" style={{ width: `${pct}%`, background: barColor }} />
                      </div>
                      <span style={{ fontSize: 11, color: 'var(--muted)' }}>{pct}%</span>
                    </div>
                  </td>
                  <td><span className={`task-status ts-${task.status}`}>{task.status}</span></td>
                  <td style={{ fontSize: 11, color: 'var(--muted)' }}>{timeAgo(task.created_at)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {!isPro && (
        <div style={{ textAlign: 'center', padding: '20px', fontSize: 12, color: 'var(--muted)', background: 'var(--bg2)', borderRadius: 8, border: '1px solid var(--border)' }}>
          🔒 Completed task history is a <span style={{ color: 'var(--amber)' }}>Pro</span> feature.
          <button className="upgrade-btn" style={{ marginLeft: 16, padding: '5px 14px' }}>Upgrade →</button>
        </div>
      )}
    </div>
  );
}

export function ScoreboardPage({ agents }) {
  const sorted = [...agents].sort((a, b) => b.ranking_score - a.ranking_score);

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">Scoreboard</div>
          <div className="page-sub">Agents ranked by computing power</div>
        </div>
      </div>

      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Agent</th>
              <th>Score</th>
              <th>CPU</th>
              <th>RAM free</th>
              <th>GPU</th>
              <th>Latency</th>
              <th>Uptime</th>
            </tr>
          </thead>
          <tbody>
            {sorted.map((agent, i) => {
              const rank = rankLabel(agent.ranking_score);
              const cpuColor = agent.cpu_util > 80 ? 'var(--red)' : agent.cpu_util > 60 ? 'var(--amber)' : 'var(--green)';

              return (
                <tr key={agent.id}>
                  <td style={{ color: 'var(--muted)', fontSize: 12 }}>{i + 1}</td>
                  <td>
                    <div className="agent-cell">
                      <div className="status-dot" style={{ background: statusColor(agent.status) }} />
                      <div>
                        <div style={{ fontWeight: 500 }}>{agent.name} <span className={`rank-badge ${rank.cls}`}>{rank.label}</span></div>
                        <div style={{ fontSize: 10, color: 'var(--muted)' }}>{agent.os} · {agent.type}</div>
                      </div>
                    </div>
                  </td>
                  <td style={{ fontWeight: 600, fontSize: 15, color: agent.ranking_score > 0 ? 'var(--text)' : 'var(--muted)' }}>
                    {agent.ranking_score || '—'}
                  </td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div className="bar-wrap">
                        <div className="bar-fill" style={{ width: `${agent.cpu_util}%`, background: cpuColor }} />
                      </div>
                      <span style={{ fontSize: 11, color: 'var(--muted)' }}>{agent.cpu_util}%</span>
                    </div>
                  </td>
                  <td style={{ fontSize: 12, color: 'var(--muted)' }}>{agent.ram_free_gb ? `${agent.ram_free_gb} GB` : '—'}</td>
                  <td style={{ fontSize: 12, color: 'var(--muted)' }}>{agent.gpu_present ? agent.gpu_vendor : 'none'}</td>
                  <td style={{ fontSize: 12, color: 'var(--muted)' }}>{agent.latency_ms != null ? `${agent.latency_ms} ms` : '—'}</td>
                  <td style={{ fontSize: 12, color: 'var(--muted)' }}>
                    {agent.uptime ? `${Math.floor(agent.uptime / 3600)}h` : '—'}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function ProLockedPage({ title }) {
  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">{title}</div>
          <div className="page-sub">Pro feature</div>
        </div>
      </div>
      <div style={{ textAlign: 'center', padding: '60px 20px', background: 'var(--bg2)', borderRadius: 10, border: '1px solid var(--border)' }}>
        <div style={{ fontSize: 32, marginBottom: 16 }}>🔒</div>
        <div style={{ fontSize: 14, fontWeight: 500, marginBottom: 8 }}>{title} requires Pro</div>
        <div style={{ fontSize: 12, color: 'var(--muted)', marginBottom: 24 }}>Upgrade to access full task history, retrain logs, and more.</div>
        <button className="upgrade-btn" style={{ fontSize: 13, padding: '10px 28px' }}>Upgrade to Pro · $12/mo</button>
      </div>
    </div>
  );
}
