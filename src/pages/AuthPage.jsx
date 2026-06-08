import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';

import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import { toast } from '../components/Toast';
import LottieImport from 'lottie-react';
const Lottie = typeof LottieImport === 'function' ? LottieImport : LottieImport.default;
import authAnimation from '../assets/auth-lottie.json';
import loadingAnimation from '../assets/loading-lottie.json';
import appLogo from '../assets/Gemini_Generated_Image_ur8jn7ur8jn7ur8j-removebg-preview_upscaled.png';
import waveBg from '../assets/wave-bg.jpg';
export default function AuthPage() {
  const [tab, setTab] = useState('login');
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  
  // Transition states
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [fadeOut, setFadeOut] = useState(false);
  const [loadingText, setLoadingText] = useState('Verifying credentials...');

  const { user, login } = useAuth();
  const navigate = useNavigate();

  // Redirect if already logged in
  useEffect(() => {
    if (user && !isTransitioning) {
      const role = user.role;
      navigate(role === 'admin' ? '/admin' : role === 'staff' ? '/staff' : '/student', { replace: true });
    }
  }, [user, navigate, isTransitioning]);

  // Vanta.js Birds Effect
  const vantaRef = useRef(null);
  useEffect(() => {
    if (!vantaRef.current) return;
    let vantaEffect;
    try {
      if (window.VANTA && window.VANTA.BIRDS) {
        vantaEffect = window.VANTA.BIRDS({
          el: vantaRef.current,
          mouseControls: true,
        touchControls: true,
        gyroControls: false,
        minHeight: 200.00,
        minWidth: 200.00,
        scale: 1.00,
        scaleMobile: 1.00,
          backgroundColor: 0x0F172A,
          backgroundAlpha: 0.00,
          color1: 0x0ea5e9,
          color2: 0x8b5cf6,
        colorMode: "varianceGradient",
        quantity: 5,
        birdSize: 1,
        wingSpan: 30,
        speedLimit: 5,
        separation: 20,
        alignment: 20,
        cohesion: 20
      });
      }
    } catch (e) {
      console.error("Vanta initialization failed:", e);
    }
    return () => {
      if (vantaEffect) vantaEffect.destroy();
    }
  }, []);

  // Login form state
  const [loginData, setLoginData] = useState({ email: '', password: '' });
  // Signup form state
  const [signupData, setSignupData] = useState({ name: '', email: '', password: '', role: 'student' });

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    // Start overlay transition sequence immediately
    setIsTransitioning(true);
    setFadeOut(false);
    setLoadingText('Verifying credentials...');

    const startTime = Date.now();

    // Schedule text updates
    const t1 = setTimeout(() => {
      setLoadingText('Preparing your dashboard...');
    }, 850);

    const t2 = setTimeout(() => {
      setLoadingText('Connecting to SmartQueue...');
    }, 1700);

    try {
      const res = await api.post('/auth/login', loginData);
      if (res.data.success) {
        const { token } = res.data.data;
        let loggedUser = res.data.data.user;
        let role = loggedUser?.role;

        // Temporarily store token so the axios interceptor uses the NEW token for /auth/me
        localStorage.setItem('sq_token', token);

        try {
           const meRes = await api.get('/auth/me');
           if (meRes.data.success) {
              loggedUser = meRes.data.data.user;
              role = loggedUser?.role;
           }
        } catch (e) {
           console.error('Failed to fetch full profile', e);
        }

        const elapsed = Date.now() - startTime;
        const minWait = 1800; // Shorter wait since no logo animation
        const remaining = Math.max(0, minWait - elapsed);

        setTimeout(() => {
          if (!role) {
             toast('Login failed: User role is missing from server', 'error');
             setFadeOut(true);
             setTimeout(() => setIsTransitioning(false), 300);
             setLoading(false);
             localStorage.removeItem('sq_token');
             return;
          }
          
          login(token, loggedUser);
          toast('Welcome back!');
          
          // Use native browser navigation to guarantee we leave AuthPage (bypassing any React Router loops).
          // We intentionally DO NOT fade out the overlay, so the transition is hidden behind the loading screen.
          setTimeout(() => {
             window.location.href = role === 'admin' ? '/admin' : role === 'staff' ? '/staff' : '/student';
          }, 400);
        }, remaining);

      } else {
        clearTimeout(t1);
        clearTimeout(t2);
        setIsTransitioning(false);
        toast(res.data.message || 'Login failed', 'error');
      }
    } catch (err) { 
      clearTimeout(t1);
      clearTimeout(t2);
      setIsTransitioning(false);
      toast(err.response?.data?.message || 'Login failed', 'error'); 
    } finally { 
      setLoading(false); 
    }
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.post('/auth/signup', signupData);
      if (res.data.success) { toast('Account created — please log in'); setTab('login'); setSignupData({ name: '', email: '', password: '', role: 'student' }); }
      else toast(res.data.message || 'Registration failed', 'error');
    } catch (err) { toast(err.response?.data?.message || 'Registration failed', 'error'); }
    finally { setLoading(false); }
  };

  return (
    <div className="auth-landing-wrapper" style={{ backgroundImage: `url(${waveBg})`, backgroundSize: 'cover', backgroundPosition: 'center' }}>
      {/* Vanta Birds Background */}
      <div className="auth-video-bg" ref={vantaRef} />
      <div className="auth-video-overlay" />

      {/* Header */}
      <header className="auth-header">
        <div className="logo" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <img src={appLogo} alt="SmartQueue Logo" style={{ height: '32px', width: 'auto', borderRadius: '6px' }} />
          <span style={{ fontWeight: 600, fontSize: '1.2rem', letterSpacing: '-0.02em', color: '#FFF' }}>SmartQueue</span>
        </div>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>Log in / Sign up</button>
      </header>

      {/* Hero Content */}
      <div className="auth-hero-content">
        <h1>Skip the line. Own your time.</h1>
        <p>The smartest way to manage university services, appointments, and office queues.</p>
        <button className="btn btn-primary btn-lg mt-4" onClick={() => setShowModal(true)}>Get Started Now</button>
      </div>

      {/* Glassmorphic Auth Modal */}
      {showModal && (
        <div className="auth-modal-backdrop" onClick={(e) => { if (e.target === e.currentTarget) setShowModal(false); }}>
          <div className="auth-modal">
            <button className="auth-modal-close" onClick={() => setShowModal(false)}>✕</button>
            <div className="auth-box">
              <div className="auth-box-form">
              <div className="auth-logo">
                <h1 className="auth-title">SmartQueue</h1>
                <p className="auth-sub">University queue management, simplified.</p>
              </div>

              {/* Tabs */}
              <div className="auth-tabs">
                <button className={`auth-tab${tab === 'login' ? ' active' : ''}`} onClick={() => setTab('login')}>Log in</button>
                <button className={`auth-tab${tab === 'signup' ? ' active' : ''}`} onClick={() => setTab('signup')}>Sign up</button>
              </div>

              {/* Login Form */}
              {tab === 'login' && (
                <form onSubmit={handleLogin} className="auth-form">
                  <div className="form-group">
                    <label htmlFor="login-email" className="form-label">Email</label>
                    <input id="login-email" name="email" type="email" className="form-input" placeholder="name@college.edu" required
                      value={loginData.email} onChange={e => setLoginData(d => ({ ...d, email: e.target.value }))} />
                  </div>
                  <div className="form-group">
                    <label htmlFor="login-password" className="form-label">Password</label>
                    <input id="login-password" name="password" type="password" className="form-input" placeholder="••••••" required
                      value={loginData.password} onChange={e => setLoginData(d => ({ ...d, password: e.target.value }))} />
                  </div>
                  <button type="submit" className="btn btn-primary btn-block mt-3" disabled={loading}>
                    {loading ? 'Logging in…' : 'Log in'}
                  </button>
                </form>
              )}

              {/* Signup Form */}
              {tab === 'signup' && (
                <form onSubmit={handleSignup} className="auth-form">
                  <div className="form-group">
                    <label htmlFor="signup-name" className="form-label">Full name</label>
                    <input id="signup-name" name="name" type="text" className="form-input" placeholder="Your name" required
                      value={signupData.name} onChange={e => setSignupData(d => ({ ...d, name: e.target.value }))} />
                  </div>
                  <div className="form-group">
                    <label htmlFor="signup-email" className="form-label">Email</label>
                    <input id="signup-email" name="email" type="email" className="form-input" placeholder="name@college.edu" required
                      value={signupData.email} onChange={e => setSignupData(d => ({ ...d, email: e.target.value }))} />
                  </div>
                  <div className="form-group">
                    <label htmlFor="signup-password" className="form-label">Password</label>
                    <input id="signup-password" name="password" type="password" className="form-input" placeholder="Min 6 characters" required
                      value={signupData.password} onChange={e => setSignupData(d => ({ ...d, password: e.target.value }))} />
                  </div>
                  <div className="form-group">
                    <label htmlFor="signup-role" className="form-label">Role</label>
                    <select id="signup-role" name="role" className="form-input" value={signupData.role} onChange={e => setSignupData(d => ({ ...d, role: e.target.value }))}>
                      <option value="student">Student</option>
                      <option value="staff">Office staff</option>
                      <option value="admin">Administrator</option>
                    </select>
                  </div>
                  <button type="submit" className="btn btn-primary btn-block mt-3" disabled={loading}>
                    {loading ? 'Creating…' : 'Create account'}
                  </button>
                </form>
              )}

              <p className="auth-hint">
                {tab === 'login'
                  ? <>No account? <button type="button" className="link-btn" onClick={() => setTab('signup')}>Sign up</button></>
                  : <>Already registered? <button type="button" className="link-btn" onClick={() => setTab('login')}>Log in</button></>
                }
              </p>
              </div>
              <div className="auth-box-lottie">
                <Lottie animationData={authAnimation} loop autoplay style={{ width: '100%', maxWidth: '360px' }} />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Smooth Login Transition Overlay */}
      {isTransitioning && (
        <div className={`auth-loading-overlay ${fadeOut ? 'fade-out' : ''}`}>
          <div className="auth-loading-glow" />
          <div className="loading-lottie-container">
            <Lottie
              animationData={loadingAnimation}
              loop
              autoplay
              className="loading-lottie"
              style={{ width: 180, height: 180 }}
            />
          </div>
          <h2 className="loading-status-title">SmartQueue</h2>
          <p className="loading-status-sub">{loadingText}</p>
        </div>
      )}
    </div>
  );
}
