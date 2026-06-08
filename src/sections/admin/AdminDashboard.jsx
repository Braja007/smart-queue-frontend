import { useState, useEffect } from 'react';
import api from '../../api/axios';
import Loader from '../../components/Loader';

export default function AdminDashboard() {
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

  if (loading) return <Loader />;

  return (
    <div>
      {/* Overall Stats */}
      <div className="stats-row mb-4">
        {[
          { label: 'Total Queues', value: services.length },
          { label: 'Waiting Now', value: totalWaiting, cls: 'text-warning' },
          { label: 'Served Today', value: totalCompleted, cls: 'text-success' },
          { label: 'Missed Today', value: totalMissed, cls: 'text-danger' },
        ].map(s => (
          <div key={s.label} className="stat-card">
            <p className="stat-label">{s.label}</p>
            <p className={`stat-value ${s.cls || ''}`}>{s.value}</p>
          </div>
        ))}
      </div>

      {/* Per-service cards */}
      <h3 className="section-title mb-3">All queues</h3>
      {services.length === 0 ? (
        <div className="empty-state"><p>No services yet. Add one from the Services tab.</p></div>
      ) : (
        <div className="services-grid">
          {services.map(s => {
            const st = stats[s._id];
            return (
              <div key={s._id} className="service-card">
                <div className="service-card-top">
                  <span className="service-prefix">{s.prefix}</span>
                  <span className={`badge ${s.isActive ? 'badge-success' : 'badge-danger'}`}>
                    {s.isActive ? 'Active' : 'Inactive'}
                  </span>
                </div>
                <p className="service-name">{s.name}</p>
                <p className="service-desc">{s.description || 'No description'}</p>
                <div className="overview-stats mt-2">
                  <div><p className="stat-label">Waiting</p><p className="stat-value text-sm">{st?.today?.waiting ?? 0}</p></div>
                  <div><p className="stat-label">Done</p><p className="stat-value text-sm text-success">{st?.today?.completed ?? 0}</p></div>
                  <div><p className="stat-label">Missed</p><p className="stat-value text-sm text-danger">{st?.today?.missed ?? 0}</p></div>
                  <div><p className="stat-label">Slots left</p><p className="stat-value text-sm">{st?.config?.remainingSlots ?? '—'}</p></div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
