// Gets coordinator URL from localStorage at call time so it's always current
function getBase() {
  return localStorage.getItem('night_coordinator') || 'http://localhost:8000';
}

function getToken() {
  try {
    const u = JSON.parse(localStorage.getItem('night_user'));
    return u?.token || '';
  } catch { return ''; }
}

const MOCK = {
  scoreboard: [
    { id: 'agent-001', name: 'artemis-pc', type: 'desktop', os: 'Windows', role: 'worker',
      status: 'online', version: '0.4.2', uptime: 561240, hostname: 'ARTEMIS-PC',
      caps: ['gpu', 'sim', 'train'], cpu_util: 68, ram_free_gb: 9.2,
      storage_free_gb: 420, gpu_vendor: 'AMD', gpu_present: true,
      latency_ms: 4, ranking_score: 947, in_flight: 2, allow_boost: true },
    { id: 'agent-002', name: 'node-02', type: 'desktop', os: 'Ubuntu', role: 'worker',
      status: 'online', version: '0.4.1', uptime: 302400, hostname: 'NODE-02',
      caps: ['sim'], cpu_util: 31, ram_free_gb: 14.1,
      storage_free_gb: 210, gpu_vendor: null, gpu_present: false,
      latency_ms: 11, ranking_score: 612, in_flight: 1, allow_boost: false },
    { id: 'agent-003', name: 'node-03', type: 'desktop', os: 'Ubuntu', role: 'worker',
      status: 'online', version: '0.4.1', uptime: 288000, hostname: 'NODE-03',
      caps: ['sim'], cpu_util: 22, ram_free_gb: 11.8,
      storage_free_gb: 180, gpu_vendor: null, gpu_present: false,
      latency_ms: 18, ranking_score: 541, in_flight: 0, allow_boost: false },
    { id: 'agent-004', name: 'phone-01', type: 'mobile', os: 'Android', role: 'worker',
      status: 'idle', version: '0.3.9', uptime: 86400, hostname: 'PIXEL-7',
      caps: ['sim'], cpu_util: 9, ram_free_gb: 3.4,
      storage_free_gb: 44, gpu_vendor: null, gpu_present: false,
      latency_ms: 34, ranking_score: 188, in_flight: 0, allow_boost: false },
    { id: 'agent-005', name: 'node-04', type: 'desktop', os: 'Ubuntu', role: 'worker',
      status: 'offline', version: '0.4.0', uptime: 0, hostname: 'NODE-04',
      caps: [], cpu_util: 0, ram_free_gb: 0,
      storage_free_gb: 0, gpu_vendor: null, gpu_present: false,
      latency_ms: null, ranking_score: 0, in_flight: 0, allow_boost: false },
  ],
  tasks: [
    { id: 'TASK-0091', name: 'Simulation batch — forced bad decisions', status: 'running',
      agent_id: 'agent-001', progress: 312, total: 500, type: 'sim_bad', created_at: Date.now() - 3600000 },
    { id: 'TASK-0092', name: 'Simulation batch — forced good decisions', status: 'running',
      agent_id: 'agent-002', progress: 88, total: 500, type: 'sim_good', created_at: Date.now() - 1800000 },
    { id: 'TASK-0093', name: 'Straight evaluation — no influence', status: 'queued',
      agent_id: null, progress: 0, total: 200, type: 'eval', created_at: Date.now() - 900000 },
    { id: 'TASK-0089', name: 'Retrain AI on collected results', status: 'complete',
      agent_id: 'agent-001', progress: 500, total: 500, type: 'retrain', created_at: Date.now() - 86400000 },
    { id: 'TASK-0088', name: 'Straight evaluation — no influence', status: 'complete',
      agent_id: 'agent-002', progress: 200, total: 200, type: 'eval', created_at: Date.now() - 172800000 },
  ],
  coordinator: {
    hostname: 'raspberrypi.local', uptime: 561240, version: '0.4.2',
    ai_score: 74.2, total_sims: 1847, status: 'online',
    last_retrain: Date.now() - 86400000,
  },
};

async function fetchOrMock(path, mockKey) {
  try {
    const res = await fetch(`${getBase()}${path}`, {
      signal: AbortSignal.timeout(3000),
      headers: { Authorization: `Bearer ${getToken()}` },
    });
    if (!res.ok) throw new Error(res.status);
    return await res.json();
  } catch {
    return MOCK[mockKey];
  }
}

export const api = {
  getScoreboard:  () => fetchOrMock('/v0/scoreboard', 'scoreboard'),
  getTasks:       () => fetchOrMock('/v0/tasks', 'tasks'),
  getCoordinator: () => fetchOrMock('/v0/coordinator', 'coordinator'),
};
