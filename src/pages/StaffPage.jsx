import { useState } from 'react';

import Navbar from '../components/Navbar';
import TabBar from '../components/TabBar';
import StaffOverview from '../sections/staff/StaffOverview';
import QueueControl from '../sections/staff/QueueControl';
import ParticlesBackground from '../components/ParticlesBackground';

const TABS = [
  { id: 'overview', label: 'Overview' },
  { id: 'control', label: 'Queue Control' },
];

export default function StaffPage() {
  const [tab, setTab] = useState('overview');
  return (
    <>
      <ParticlesBackground />
      <div className="page">
        <Navbar />
      <main className="container section">
        <div className="page-header">
          <div>
            <p className="page-caption">Staff portal</p>
            <h2 className="page-title">Queue dispatch</h2>
          </div>
        </div>
        <TabBar tabs={TABS} active={tab} onChange={setTab} />
        <div className="tab-content">
          {tab === 'overview' && <StaffOverview />}
          {tab === 'control'  && <QueueControl />}
        </div>
      </main>
    </div>
    </>
  );
}
