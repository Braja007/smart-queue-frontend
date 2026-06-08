import { useState } from 'react';

import Navbar from '../components/Navbar';
import TabBar from '../components/TabBar';
import AdminDashboard from '../sections/admin/AdminDashboard';
import ManageServices from '../sections/admin/ManageServices';
import Analytics from '../sections/admin/Analytics';
import ParticlesBackground from '../components/ParticlesBackground';

const TABS = [
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'services',  label: 'Services' },
  { id: 'analytics', label: 'Analytics' },
];

export default function AdminPage() {
  const [tab, setTab] = useState('dashboard');
  return (
    <>
      <ParticlesBackground />
      <div className="page">
        <Navbar />
      <main className="container section">
        <div className="page-header">
          <div>
            <p className="page-caption">Admin portal</p>
            <h2 className="page-title">Control centre</h2>
          </div>
        </div>
        <TabBar tabs={TABS} active={tab} onChange={setTab} />
        <div className="tab-content">
          {tab === 'dashboard' && <AdminDashboard />}
          {tab === 'services'  && <ManageServices />}
          {tab === 'analytics' && <Analytics />}
        </div>
      </main>
    </div>
    </>
  );
}
