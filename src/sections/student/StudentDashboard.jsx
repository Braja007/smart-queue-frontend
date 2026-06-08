import { useState, useEffect, useRef } from 'react';
import api from '../../api/axios';
import { toast } from '../../components/Toast';
import Loader from '../../components/Loader';
import BookToken from './BookToken';

export default function StudentDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const pollRef = useRef(null);

  const load = async () => {
    try {
      const res = await api.get('/student/dashboard');
      if (res?.data?.success) setData(res.data.data);
    } catch (err) { 
      toast('Failed to load dashboard', 'error'); 
    } finally { 
      setLoading(false); 
    }
  };

  useEffect(() => {
    load();
    pollRef.current = setInterval(load, 30000);
    const timeout = setTimeout(() => setLoading(false), 5000); // 5s fallback
    return () => {
      clearInterval(pollRef.current);
      clearTimeout(timeout);
    };
  }, []);

  // ... (rejoin and cancel methods)

  const cancelToken = async (id) => {
    if (!window.confirm('Cancel this token?')) return;
    try {
      const res = await api.put(`/queue/cancel/${id}`);
      if (res.data.success) { toast('Token cancelled'); load(); }
      else toast(res.data.message || 'Failed', 'error');
    } catch (err) { toast('Network error', 'error'); }
  };

  const rejoinToken = async (id) => {
    try {
      const res = await api.post('/queue/rejoin', { tokenId: id });
      if (res.data.success) { toast(`Rejoined — ${res.data.data.newToken.tokenNumber}`); load(); }
      else toast(res.data.message || 'Rejoin failed', 'error');
    } catch (err) { toast('Network error', 'error'); }
  };

  if (loading && !data) return <Loader />;
  if (!data) return <p className="text-muted">No data available.</p>;

  const today = data?.today || {};
  const activeTokens = data?.today?.activeTokens || data?.activeTokens || [];

  return (
    <div className="dashboard-grid">
      {/* Summary Stats */}
      <div className="stats-row">
        {[
          { label: 'Waiting', value: today?.summary?.waiting ?? 0, cls: '' },
          { label: 'Completed', value: today?.summary?.completed ?? 0, cls: 'text-success' },
          { label: 'Missed', value: today?.summary?.missed ?? 0, cls: 'text-danger' },
          { label: 'Cancelled', value: today?.summary?.cancelled ?? 0, cls: 'text-muted' },
        ].map(s => (
          <div key={s.label} className="stat-card">
            <p className="stat-label">{s.label}</p>
            <p className={`stat-value ${s.cls}`}>{s.value}</p>
          </div>
        ))}
      </div>

      {/* Side-by-Side Main Area */}
      <div className="student-layout">
        {/* Active Tokens */}
        <div>
          <h3 className="section-title mb-3">Your active tokens</h3>
          {activeTokens && activeTokens.length > 0 ? (
            <div className="token-list">
              {activeTokens.map(t => (
                <div key={t.id} className={`card ${t.status === 'called' ? ' border-accent' : ''}`}>
                  {t.status === 'called' && (
                    <div className="badge badge-live mb-2">🔔 Proceed to counter now!</div>
                  )}
                  <div className="token-card-row" style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <div>
                      <p className="service-name text-accent">{t.service}</p>
                      <p className="stat-value text-3xl mt-1">{t.tokenNumber}</p>
                    </div>
                    <div className="text-right">
                      {t.isCurrentlyBeingServed ? (
                        <span className="badge badge-success">Being served</span>
                      ) : (
                        <>
                          <p className="stat-label">Position</p>
                          <p className="stat-value text-xl">#{t.queuePosition}</p>
                          <p className="text-muted text-sm">{t.peopleAhead} ahead</p>
                        </>
                      )}
                    </div>
                  </div>
                  <hr className="divider my-3" style={{ borderColor: 'var(--border-2)', margin: '16px 0' }} />
                  <div className="token-card-row" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <p className="stat-label">Est. wait</p>
                      <p className="text-muted font-mono">{t.estimatedWaitTime}</p>
                    </div>
                    <button className="btn btn-danger btn-sm" onClick={() => cancelToken(t.id)}>Cancel queue</button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <MissedSection rejoinToken={rejoinToken} />
          )}
        </div>

        {/* Available Services Panel */}
        <div>
          <h3 className="section-title mb-3">Available services</h3>
          <BookToken />
        </div>
      </div>
    </div>
  );
}

function MissedSection({ rejoinToken }) {
  const [missed, setMissed] = useState(null);

  useEffect(() => {
    api.get('/queue/missed-history').then(r => {
      if (r.data.success && r.data.data.missedTokens?.length > 0)
        setMissed(r.data.data.missedTokens[0]);
    });
  }, []);

  if (missed) return (
    <div className="card border-danger">
      <span className="badge badge-danger mb-2">Missed</span>
      <p className="card-title mb-1">You missed token {missed.tokenNumber}</p>
      <p className="text-muted text-sm mb-3">Service: {missed.service?.name}</p>
      <button className="btn btn-primary btn-sm" onClick={() => rejoinToken(missed.id)}>Rejoin queue</button>
    </div>
  );

  return <div className="empty-state"><p>No active token. Book one from the <strong>Book Token</strong> tab.</p></div>;
}
