import { useState, useEffect } from 'react';
import api from '../../api/axios';
import { toast } from '../../components/Toast';
import Loader from '../../components/Loader';

export default function BookToken() {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [booking, setBooking] = useState(null);
  const [confirm, setConfirm] = useState(null);

  useEffect(() => {
    api.get('/student/dashboard')
      .then(r => { if (r.data.success) setServices(r.data.data.availableServices || []); })
      .catch((err) => toast('Failed to load services', 'error'))
      .finally(() => setLoading(false));
  }, []);

  const book = async (serviceId) => {
    setBooking(serviceId);
    try {
      const res = await api.post('/queue/token', { serviceId });
      if (res.data.success) {
        toast(`Booked ${res.data.data.token.tokenNumber} ✓`);
        setConfirm(res.data.data.token);
        setServices(prev => prev.filter(s => s.id !== serviceId));
      } else toast(res.data.message || 'Booking failed', 'error');
    } catch (err) { toast(err.response?.data?.message || 'Booking failed', 'error'); }
    finally { setBooking(null); }
  };

  if (loading) return <Loader />;

  return (
    <div>
      <p className="section-sub mb-4">Select a service to join its queue. You can hold one active token per service.</p>

      {confirm && (
        <div className="card border-success mb-4">
          <p className="badge badge-success mb-2">✓ Token booked</p>
          <p className="token-number">{confirm.tokenNumber}</p>
          <p className="text-muted text-sm mt-1">Head to the Dashboard tab to track your position.</p>
          <button className="btn btn-ghost btn-sm mt-3" onClick={() => setConfirm(null)}>Dismiss</button>
        </div>
      )}

      {services.length === 0 && !confirm ? (
        <div className="empty-state"><p>All services are fully booked or you already have active tokens.</p></div>
      ) : (
        <div className="services-grid">
          {services.map(s => (
            <div key={s.id} className="service-card">
              <div className="service-card-top">
                <span className="service-prefix">{s.prefix}</span>
                <span className="badge badge-success">Open</span>
              </div>
              <p className="service-name">{s.name}</p>
              <p className="service-desc">{s.description || 'Available for booking'}</p>
              <div className="service-meta">
                <span>⏱ ~{s.avgProcessTime}/person</span>
              </div>
              <button
                className="btn btn-primary btn-block mt-3"
                onClick={() => book(s.id)}
                disabled={booking === s.id}
              >
                {booking === s.id ? 'Booking…' : 'Book token'}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
