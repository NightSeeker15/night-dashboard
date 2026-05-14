import { rankLabel, statusColor, formatUptime, formatBytes } from './utils';

export default function AgentsPage({ agents }) {
  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">Agents</div>
          <div className="page-sub">{agents.filter(a => a.status === 'online').length} online · {agents.length} total</div>
        </div>
      </div>

      <div className="agent-detail-grid">
        {agents.map(agent => {
          const rank = rankLabel(agent.ranking_score);
          const cpuColor = agent.cpu_util > 80 ? 'var(--red)' : agent.cpu_util > 60 ? 'var(--amber)' : 'var(--green)';

          return (
            <div key={agent.id} className="agent-detail-card">
              <div className="adc-header">
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div className="status-dot" style={{ background: statusColor(agent.status), width: 9, height: 9 }} />
                  <span className="adc-name">{agent.name}</span>
                  <span className={`rank-badge ${rank.cls}`}>{rank.label}</span>
                </div>
                <span style={{ fontSize: 10, color: 'var(--muted)' }}>v{agent.version}</span>
              </div>

              <div className="adc-row"><span>Hostname</span><span>{agent.hostname}</span></div>
              <div className="adc-row"><span>OS</span><span>{agent.os}</span></div>
              <div className="adc-row"><span>Type</span><span>{agent.type}</span></div>
              <div className="adc-row"><span>Role</span><span>{agent.role}</span></div>
              <div className="adc-row"><span>Status</span><span style={{ color: statusColor(agent.status) }}>{agent.status}</span></div>
              <div className="adc-row"><span>Uptime</span><span>{formatUptime(agent.uptime)}</span></div>
              <div className="adc-row"><span>Latency to Pi</span><span>{agent.latency_ms != null ? `${agent.latency_ms} ms` : '—'}</span></div>
              <div className="adc-row"><span>Ranking score</span><span style={{ fontWeight: 600 }}>{agent.ranking_score || '—'}</span></div>

              <div className="adc-row">
                <span>CPU util</span>
                <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <div className="bar-wrap" style={{ width: 60 }}>
                    <div className="bar-fill" style={{ width: `${agent.cpu_util}%`, background: cpuColor }} />
                  </div>
                  {agent.cpu_util}%
                </span>
              </div>

              <div className="adc-row"><span>RAM free</span><span>{formatBytes(agent.ram_free_gb)}</span></div>
              <div className="adc-row"><span>Storage free</span><span>{formatBytes(agent.storage_free_gb)}</span></div>
              <div className="adc-row"><span>GPU</span><span>{agent.gpu_present ? agent.gpu_vendor : 'none'}</span></div>
              <div className="adc-row"><span>In-flight tasks</span><span>{agent.in_flight}</span></div>
              <div className="adc-row"><span>Boost allowed</span><span style={{ color: agent.allow_boost ? 'var(--green)' : 'var(--muted)' }}>{agent.allow_boost ? 'yes' : 'no'}</span></div>

              {agent.caps?.length > 0 && (
                <div style={{ marginTop: 12 }}>
                  <div style={{ fontSize: 10, color: 'var(--muted)', marginBottom: 6, letterSpacing: '0.06em' }}>CAPABILITIES</div>
                  <div className="caps-list">
                    {agent.caps.map(c => <span key={c} className="cap-tag">{c}</span>)}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
