import { useState, useEffect } from 'react';
import api from '../../api/axios';
import { toast } from '../../components/Toast';
import Loader from '../../components/Loader';

const EMPTY_FORM = { name: '', prefix: '', dailyLimit: 100, avgProcessTime: 5, description: '', isActive: true };

export default function ManageServices() {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editId, setEditId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);

  const load = async () => {
    try {
      const res = await api.get('/services');
      if (res.data.success) setServices(res.data.data.services);
    } finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const openCreate = () => { setForm(EMPTY_FORM); setEditId(null); setShowForm(true); };
  const openEdit = (s) => {
    setForm({ name: s.name, prefix: s.prefix, dailyLimit: s.dailyLimit, avgProcessTime: s.avgProcessTime, description: s.description || '', isActive: s.isActive });
    setEditId(s._id); setShowForm(true);
  };

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { ...form, prefix: form.prefix.toUpperCase(), dailyLimit: parseInt(form.dailyLimit), avgProcessTime: parseInt(form.avgProcessTime) };
      const res = editId
        ? await api.put(`/services/${editId}`, payload)
        : await api.post('/services/create', payload);
      if (res.data.success) { toast(editId ? 'Service updated' : 'Service created'); setShowForm(false); load(); }
      else toast(res.data.message || 'Failed', 'error');
    } catch { toast('Network error', 'error'); }
    finally { setSaving(false); }
  };

  const deleteService = async (id) => {
    if (!confirm('Delete this service?')) return;
    try {
      const res = await api.delete(`/services/${id}`);
      if (res.data.success) { toast('Deleted'); load(); }
      else toast(res.data.message || 'Failed', 'error');
    } catch { toast('Network error', 'error'); }
  };

  const field = (key) => ({ value: form[key], onChange: e => setForm(f => ({ ...f, [key]: e.target.type === 'checkbox' ? e.target.checked : e.target.value })) });

  if (loading) return <Loader />;

  return (
    <div>
      <div className="section-header mb-4">
        <p className="section-sub">Manage office services and their queue settings.</p>
        <button className="btn btn-primary btn-sm" onClick={openCreate}>+ Add service</button>
      </div>

      {/* Inline Form */}
      {showForm && (
        <div className="inline-form card mb-4">
          <h3 className="section-title mb-3">{editId ? 'Edit service' : 'New service'}</h3>
          <form onSubmit={save} className="service-form">
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Name</label>
                <input className="form-input" placeholder="Registrar Office" required maxLength={100} {...field('name')} />
              </div>
              <div className="form-group">
                <label className="form-label">Token prefix (1–3 letters)</label>
                <input className="form-input" placeholder="REG" required pattern="[A-Za-z]{1,3}" {...field('prefix')} />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Daily limit</label>
                <input type="number" className="form-input" min="1" {...field('dailyLimit')} />
              </div>
              <div className="form-group">
                <label className="form-label">Avg. processing time (min)</label>
                <input type="number" className="form-input" min="1" {...field('avgProcessTime')} />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Description</label>
              <input className="form-input" placeholder="Optional" maxLength={250} {...field('description')} />
            </div>
            <div className="form-check">
              <input type="checkbox" id="svc-active" checked={form.isActive} onChange={e => setForm(f => ({ ...f, isActive: e.target.checked }))} />
              <label htmlFor="svc-active" className="form-label" style={{ marginBottom: 0 }}>Active</label>
            </div>
            <div className="form-actions mt-3">
              <button type="button" className="btn btn-ghost" onClick={() => setShowForm(false)}>Cancel</button>
              <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving…' : 'Save service'}</button>
            </div>
          </form>
        </div>
      )}

      {/* Services Table */}
      {services.length === 0 ? (
        <div className="empty-state"><p>No services yet. Click "Add service" to get started.</p></div>
      ) : (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr><th>Name</th><th>Prefix</th><th>Daily Limit</th><th>Avg. Time</th><th>Status</th><th className="text-right">Actions</th></tr>
            </thead>
            <tbody>
              {services.map(s => (
                <tr key={s._id}>
                  <td className="font-bold">{s.name}</td>
                  <td className="mono text-accent font-bold">{s.prefix}</td>
                  <td>{s.dailyLimit}</td>
                  <td>{s.avgProcessTime} min</td>
                  <td><span className={`badge ${s.isActive ? 'badge-success' : 'badge-danger'}`}>{s.isActive ? 'Active' : 'Inactive'}</span></td>
                  <td className="text-right">
                    <button className="btn btn-ghost btn-sm mr-1" onClick={() => openEdit(s)}>Edit</button>
                    <button className="btn btn-danger btn-sm" onClick={() => deleteService(s._id)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
