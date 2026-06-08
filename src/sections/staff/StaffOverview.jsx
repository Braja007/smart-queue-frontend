import { useState, useEffect } from 'react';
import api from '../../api/axios';
import Loader from '../../components/Loader';

export default function StaffOverview() {
  const [services, setServices] = useState([]);
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);

  const load = async () => {
    try {
      const sRes = await api.get('/services');
      if (!sRes.data.success) return;
      const svcs = sRes.data.data.services;
      setServices(svcs);
      const statsList = await Promise.all(svcs.map(s => api.get(`/services/${s._id}/stats`)));
      const map = {};
      svcs.forEach((s, i) => {
        if (statsList[i].data.success) map[s._id] = statsList[i].data.data.stats;
      });
      setStats(map);
    } finally { setLoading(false); }
  };

  useEffect(() => { load(); const t = setInterval(load, 30000); return () => clearInterval(t); }, []);

  const totalWaiting   = Object.values(stats).reduce((a, s) => a + (s?.today?.waiting ?? 0), 0);
  const totalCompleted = Object.values(stats).reduce((a, s) => a + (s?.today?.completed ?? 0), 0);
  const totalMissed    = Object.values(stats).reduce((a, s) => a + (s?.today?.missed ?? 0), 0);
  const activeServices = services.filter(s => s.isActive).length;

  if (loading) return <Loader />;

  return (
    <div>
      {/* KPI Metrics Row */}
      <div className="stats-row mb-4">
        <div className="stat-card">
          <p className="stat-label">Total Waiting</p>
          <p className="stat-value text-warning">{totalWaiting}</p>
        </div>
        <div className="stat-card">
          <p className="stat-label">Served Today</p>
          <p className="stat-value text-success">{totalCompleted}</p>
        </div>
        <div className="stat-card">
          <p className="stat-label">Active Queues</p>
          <p className="stat-value">{activeServices} <span className="text-sm text-muted">/ {services.length}</span></p>
        </div>
      </div>
      
      <p className="section-sub mb-4">Live overview of all office service queues.</p>
      {services.length === 0 ? (
        <div className="empty-state"><p>No services configured yet.</p></div>
      ) : (
        <div className="services-grid">
          {services.map(s => {
            const st = stats[s._id];
            const waiting   = st?.today?.waiting ?? 0;
            const completed = st?.today?.completed ?? 0;
            const missed    = st?.today?.missed ?? 0;
            return (
              <div key={s._id} className="service-card">
                <div className="service-card-top">
                  <span className="service-prefix">{s.prefix}</span>
                  <span className={`badge ${s.isActive ? 'badge-success' : 'badge-danger'}`}>
                    {s.isActive ? 'Active' : 'Paused'}
                  </span>
                </div>
                <p className="service-name">{s.name}</p>
                <p className="service-desc text-sm mb-3">{s.description || 'No description'}</p>
                <div className="overview-stats">
                  <div><p className="stat-label">Waiting</p><p className="stat-value">{waiting}</p></div>
                  <div><p className="stat-label">Done</p><p className="stat-value text-success">{completed}</p></div>
                  <div><p className="stat-label">Missed</p><p className="stat-value text-danger">{missed}</p></div>
                  <div><p className="stat-label">Slots left</p><p className="stat-value">{st?.config?.remainingSlots ?? '—'}</p></div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
