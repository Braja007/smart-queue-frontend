import { useState } from 'react';

import Navbar from '../components/Navbar';
import TabBar from '../components/TabBar';
import StudentDashboard from '../sections/student/StudentDashboard';
import BookToken from '../sections/student/BookToken';
import TokenHistory from '../sections/student/TokenHistory';
import ParticlesBackground from '../components/ParticlesBackground';

const TABS = [
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'history', label: 'History' },
];

export default function StudentPage() {
  const [tab, setTab] = useState('dashboard');
  return (
    <>
      <ParticlesBackground />
      <div className="page">
        <Navbar />
        <main className="container section">
        <div className="page-header">
          <div>
            <p className="page-caption">Student portal</p>
            <h2 className="page-title">My queue</h2>
          </div>
        </div>
        <TabBar tabs={TABS} active={tab} onChange={setTab} />
        <div className="tab-content">
          {tab === 'dashboard' && <StudentDashboard />}
          {tab === 'history'   && <TokenHistory />}
        </div>
        </main>
      </div>
    </>
  );
}
