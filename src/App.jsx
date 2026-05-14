import { useState, useEffect, useCallback } from 'react';
import { useAuth } from './AuthContext';
import { api } from './api';
import Sidebar from './Sidebar';
import Login from './Login';
import DashboardPage from './DashboardPage';
import AgentsPage from './AgentsPage';
import { TasksPage, ScoreboardPage, ProLockedPage } from './Pages';

export default function App() {
  const { user, isPro } = useAuth();
  const [page, setPage] = useState('dashboard');
  const [agents, setAgents] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [coordinator, setCoordinator] = useState(null);
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState(null);

  const fetchAll = useCallback(async () => {
    const [sb, t, coord] = await Promise.all([
      api.getScoreboard(),
      api.getTasks(),
      api.getCoordinator(),
    ]);
    setAgents(sb);
    setTasks(t);
    setCoordinator(coord);
    setLastUpdated(new Date());
    setLoading(false);
  }, []);

  useEffect(() => {
    if (!user) return;
    fetchAll();
    const interval = setInterval(fetchAll, 15000);
    return () => clearInterval(interval);
  }, [user, fetchAll]);

  if (!user) return <Login />;

  if (loading) {
    return (
      <div className="app">
        <div className="spinner" style={{ gridColumn: '1/-1' }}>
          <svg className="spin" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--green)" strokeWidth="2">
            <path d="M21 12a9 9 0 1 1-6.219-8.56"/>
          </svg>
          Connecting to coordinator...
        </div>
      </div>
    );
  }

  const renderPage = () => {
    switch (page) {
      case 'dashboard':  return <DashboardPage agents={agents} tasks={tasks} coordinator={coordinator} />;
      case 'agents':     return <AgentsPage agents={agents} />;
      case 'tasks':      return <TasksPage tasks={tasks} agents={agents} />;
      case 'scoreboard': return <ScoreboardPage agents={agents} />;
      case 'history':    return isPro ? <ProLockedPage title="Task History" /> : <ProLockedPage title="Task History" />;
      case 'retrain':    return isPro ? <ProLockedPage title="Retrain Logs" /> : <ProLockedPage title="Retrain Logs" />;
      default:           return <DashboardPage agents={agents} tasks={tasks} coordinator={coordinator} />;
    }
  };

  return (
    <div className="app">
      <Sidebar page={page} setPage={setPage} coordinator={coordinator} />
      <main className="main">
        <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: 12, marginBottom: 4, fontSize: 10, color: 'var(--muted)' }}>
          {lastUpdated && <>last updated {lastUpdated.toLocaleTimeString()}</>}
          <button className="refresh-btn" onClick={fetchAll}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>
            </svg>
            refresh
          </button>
        </div>
        {renderPage()}
      </main>
    </div>
  );
}
