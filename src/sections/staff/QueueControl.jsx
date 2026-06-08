import { useState, useEffect, useRef } from 'react';
import api from '../../api/axios';
import { toast } from '../../components/Toast';
import Loader from '../../components/Loader';

export default function QueueControl() {
  const [services, setServices] = useState([]);
  const [selectedId, setSelectedId] = useState('');
  const [queueData, setQueueData] = useState(null);
  const [processed, setProcessed] = useState(null);
  const [missed, setMissed] = useState(null);
  const [loading, setLoading] = useState(false);
  const [tab, setTab] = useState('processed');
  const pollRef = useRef(null);

  // Load service list
  useEffect(() => {
    api.get('/services').then(r => {
      if (r.data.success) setServices(r.data.data.services);
    });
  }, []);

  // Load queue data when service selected
  const loadQueue = async () => {
    if (!selectedId) return;
    try {
      const [qRes, pRes, mRes] = await Promise.all([
        api.get(`/staff/queue/${selectedId}`),
        api.get(`/staff/processed/${selectedId}`),
        api.get(`/staff/missed/${selectedId}`),
      ]);
      if (qRes.data.success) setQueueData(qRes.data.data);
      if (pRes.data.success) setProcessed(pRes.data.data);
      if (mRes.data.success) setMissed(mRes.data.data);
    } catch { toast('Failed to load queue', 'error'); }
  };

  useEffect(() => {
    if (!selectedId) { setQueueData(null); setProcessed(null); setMissed(null); return; }
    setLoading(true);
    loadQueue().finally(() => setLoading(false));
    pollRef.current = setInterval(loadQueue, 5000);
    return () => clearInterval(pollRef.current);
  }, [selectedId]);

  const action = async (url, method = 'put', body = {}) => {
    try {
      const res = await api[method](url, body);
      if (res.data.success) { toast('Done ✓'); loadQueue(); }
      else toast(res.data.message || 'Failed', 'error');
    } catch { toast('Network error', 'error'); }
  };

  const q = queueData?.queue;
  const waitingList = queueData?.waitingList || [];
  const ct = q?.currentToken;

  return (
    <div className="queue-control">
      {/* Service Selector */}
      <div className="qc-selector">
        <label className="form-label">Select service</label>
        <select className="form-select" value={selectedId} onChange={e => setSelectedId(e.target.value)}>
          <option value="">Choose a service…</option>
          {services.map(s => <option key={s._id} value={s._id}>{s.name} ({s.prefix})</option>)}
        </select>
      </div>

      {!selectedId ? (
        <div className="empty-state mt-4"><p>Select a service to begin managing the queue.</p></div>
      ) : loading ? <Loader /> : (
        <div className="qc-layout">
          {/* Left: Serving + Controls */}
          <div className="qc-main">
            {/* Now Serving Panel */}
            <div className={`serve-panel${q?.isPaused ? ' paused' : ''}`}>
              <div className="serve-panel-header">
                <p className="section-label">Now serving</p>
                <span className={`badge ${q?.isPaused ? 'badge-danger' : 'badge-live'}`}>
                  {q?.isPaused ? 'Paused' : 'Active'}
                </span>
              </div>
              {ct ? (
                <div className="serving-info">
                  <p className="serving-token">{ct.tokenNumber}</p>
                  <p className="serving-name">{ct.student?.name}</p>
                  <p className="text-muted text-sm">Called at {new Date(ct.calledAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                </div>
              ) : (
                <div className="serving-empty"><p className="text-muted">No token currently called.</p></div>
              )}
              <div className="serve-actions">
                <button className="btn btn-success" disabled={!ct} onClick={() => action(`/queue/complete/${selectedId}`)}>✓ Complete</button>
                <button className="btn btn-danger" disabled={!ct} onClick={() => { if (confirm('Mark as missed?')) action(`/queue/skip/${selectedId}`); }}>✕ Skip</button>
              </div>
            </div>

            {/* Waiting list */}
            <div className="card-flush mt-3">
              <div className="card-flush-header">
                <p className="section-label">Waiting ({waitingList.length})</p>
                <div className="flex gap-1">
                  {q?.isPaused
                    ? <button className="btn btn-ghost btn-sm" onClick={() => action(`/queue/resume/${selectedId}`)}>▶ Resume</button>
                    : <button className="btn btn-ghost btn-sm" onClick={() => action(`/queue/pause/${selectedId}`)}>⏸ Pause</button>
                  }
                </div>
              </div>
              {waitingList.length === 0 ? (
                <div className="empty-state p-4"><p>Queue is empty.</p></div>
              ) : (
                <div className="table-wrap">
                  <table className="data-table">
                    <thead><tr><th>#</th><th>Token</th><th>Student</th><th>Est. Wait</th><th>Booked</th><th>Rejoin</th></tr></thead>
                    <tbody>
                      {waitingList.map(w => (
                        <tr key={w.tokenNumber}>
                          <td className="font-bold">#{w.position}</td>
                          <td className="mono font-bold">{w.tokenNumber}</td>
                          <td>{w.student?.name}</td>
                          <td>{w.estimatedWaitTime}</td>
                          <td className="text-muted text-sm">{new Date(w.bookedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</td>
                          <td>{w.isRejoined ? <span className="badge badge-warning">Yes</span> : '—'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>

          {/* Right: Call Next + Lists */}
          <div className="qc-sidebar">
            <div className="cta-panel">
              <p className="section-label">Dispatch</p>
              <button
                className="btn btn-primary btn-lg btn-block"
                disabled={!!ct || q?.isPaused || waitingList.length === 0}
                onClick={() => action(`/queue/next/${selectedId}`)}
              >
                Call Next
              </button>
              <p className="text-muted text-sm mt-2">{waitingList.length} waiting</p>
            </div>

            {/* Stats */}
            <div className="card">
              <p className="section-label mb-3">Today's stats</p>
              <div className="mini-stats">
                <div><p className="stat-label">Done</p><p className="stat-value text-success">{processed?.totalProcessed ?? 0}</p></div>
                <div><p className="stat-label">Missed</p><p className="stat-value text-danger">{missed?.totalMissed ?? 0}</p></div>
              </div>
            </div>

            {/* Completed / Missed Tabs */}
            <div className="card-flush">
              <div className="mini-tabs">
                <button className={`tab-btn${tab === 'processed' ? ' active' : ''}`} onClick={() => setTab('processed')}>Completed</button>
                <button className={`tab-btn${tab === 'missed' ? ' active' : ''}`} onClick={() => setTab('missed')}>Missed</button>
              </div>
              <div className="inline-list">
                {tab === 'processed' ? (
                  (processed?.processedTokens || []).slice(0, 8).length === 0
                    ? <div className="empty-state p-4"><p className="text-sm">Nothing yet</p></div>
                    : processed.processedTokens.slice(0, 8).map(t => (
                      <div key={t.tokenNumber} className="inline-list-item">
                        <span className="mono text-success font-bold">{t.tokenNumber}</span>
                        <span className="text-muted">{t.student?.name}</span>
                        <span className="text-sm text-muted">{new Date(t.completedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                      </div>
                    ))
                ) : (
                  (missed?.missedTokens || []).slice(0, 8).length === 0
                    ? <div className="empty-state p-4"><p className="text-sm">Nothing yet</p></div>
                    : missed.missedTokens.slice(0, 8).map(t => (
                      <div key={t.tokenNumber} className="inline-list-item">
                        <span className="mono text-danger font-bold">{t.tokenNumber}</span>
                        <span className="text-muted">{t.student?.name}</span>
                        <span className="text-sm text-muted">{t.isRejoined ? 'Rejoined' : '—'}</span>
                      </div>
                    ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
