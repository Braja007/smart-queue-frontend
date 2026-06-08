import { useState, useEffect } from 'react';
import api from '../../api/axios';
import Loader from '../../components/Loader';

const STATUS_COLORS = {
  completed: 'badge-success',
  missed: 'badge-danger',
  cancelled: 'badge-muted',
  waiting: 'badge-warning',
  called: 'badge-info',
};

export default function TokenHistory() {
  const [tokens, setTokens] = useState([]);
  const [pagination, setPagination] = useState({});
  const [page, setPage] = useState(1);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  const load = async (p = page) => {
    setLoading(true);
    try {
      const res = await api.get(`/student/history?page=${p}&limit=8`);
      if (res.data.success) {
        setTokens(res.data.data.tokens);
        setPagination(res.data.data.pagination);
      }
    } finally { setLoading(false); }
  };

  useEffect(() => { load(page); }, [page]);

  const filtered = filter === 'all' ? tokens : tokens.filter(t => t.status === filter);

  return (
    <div className="card">
      <div className="history-controls">
        <p className="section-sub">Your token booking history</p>
        <select className="form-select" value={filter} onChange={e => setFilter(e.target.value)}>
          <option value="all">All statuses</option>
          <option value="waiting">Waiting</option>
          <option value="called">Called</option>
          <option value="completed">Completed</option>
          <option value="missed">Missed</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>

      {loading ? <Loader /> : filtered.length === 0 ? (
        <div className="empty-state"><p>No history found.</p></div>
      ) : (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Token</th>
                <th>Service</th>
                <th>Date</th>
                <th>Status</th>
                <th>Info</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(t => {
                const info = [
                  t.completedAt ? `Done ${new Date(t.completedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}` : '',
                  t.missedAt ? `Missed ${new Date(t.missedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}` : '',
                  t.isRejoined ? '(Rejoined)' : '',
                ].filter(Boolean).join(' ');
                return (
                  <tr key={t.id}>
                    <td className="mono font-bold">{t.tokenNumber}</td>
                    <td>{t.service}</td>
                    <td className="text-muted">{t.bookedDate}</td>
                    <td><span className={`badge ${STATUS_COLORS[t.status] || 'badge-muted'}`}>{t.status}</span></td>
                    <td className="text-muted text-sm">{info || '—'}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Pagination */}
      {pagination.totalPages > 1 && (
        <div className="pagination">
          <span className="text-muted text-sm">Page {pagination.page} of {pagination.totalPages}</span>
          <div className="flex gap-1">
            <button className="btn btn-ghost btn-sm" disabled={page <= 1} onClick={() => setPage(p => p - 1)}>Prev</button>
            <button className="btn btn-ghost btn-sm" disabled={page >= pagination.totalPages} onClick={() => setPage(p => p + 1)}>Next</button>
          </div>
        </div>
      )}
    </div>
  );
}
