export function formatUptime(seconds) {
  if (!seconds) return '—';
  const d = Math.floor(seconds / 86400);
  const h = Math.floor((seconds % 86400) / 3600);
  if (d > 0) return `${d}d ${h}h`;
  const m = Math.floor((seconds % 3600) / 60);
  return `${h}h ${m}m`;
}

export function formatBytes(gb) {
  if (!gb) return '—';
  return `${gb.toFixed(1)} GB`;
}

export function rankLabel(score) {
  if (score >= 800) return { label: 'α', cls: 'rank-alpha' };
  if (score >= 400) return { label: 'β', cls: 'rank-beta' };
  if (score > 0)    return { label: 'γ', cls: 'rank-gamma' };
  return { label: '—', cls: 'rank-offline' };
}

export function statusColor(status) {
  return { online: '#1D9E75', idle: '#BA7517', offline: '#888780' }[status] || '#888780';
}

export function taskTypeLabel(type) {
  return {
    sim_bad:  'Sim · forced bad',
    sim_good: 'Sim · forced good',
    eval:     'Straight eval',
    retrain:  'AI retrain',
  }[type] || type;
}

export function timeAgo(ts) {
  const diff = Date.now() - ts;
  const m = Math.floor(diff / 60000);
  if (m < 1) return 'just now';
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
}
