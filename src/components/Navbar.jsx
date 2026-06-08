import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

import appLogo from '../assets/Gemini_Generated_Image_ur8jn7ur8jn7ur8j-removebg-preview_upscaled.png';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => { logout(); navigate('/'); };

  const roleBadgeClass = {
    admin: 'badge badge-accent',
    staff: 'badge badge-warning',
    student: 'badge badge-success',
  }[user?.role] || 'badge';

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <div className="logo" onClick={() => navigate('/')} style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <img src={appLogo} alt="SmartQueue Logo" style={{ display: 'block', height: '32px', width: 'auto', borderRadius: '6px' }} />
          <span style={{ fontWeight: 600, fontSize: '1.2rem', letterSpacing: '-0.02em' }}>SmartQueue</span>
        </div>
        {user && (
          <div className="nav-user">
            <span className="nav-name">{user.name}</span>
            <span className={roleBadgeClass}>{user.role}</span>
            <button className="btn btn-ghost btn-sm" onClick={handleLogout}>Log out</button>
          </div>
        )}
      </div>
    </header>
  );
}
