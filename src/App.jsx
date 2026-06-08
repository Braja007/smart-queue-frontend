import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Toast from './components/Toast';
import AuthPage    from './pages/AuthPage';
import StudentPage from './pages/StudentPage';
import StaffPage   from './pages/StaffPage';
import AdminPage   from './pages/AdminPage';
import './styles/global.css';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toast />
        <Routes>
          <Route path="/" element={<AuthPage />} />
          <Route path="/student" element={
            <ProtectedRoute role="student"><StudentPage /></ProtectedRoute>
          } />
          <Route path="/staff" element={
            <ProtectedRoute role="staff"><StaffPage /></ProtectedRoute>
          } />
          <Route path="/admin" element={
            <ProtectedRoute role="admin"><AdminPage /></ProtectedRoute>
          } />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
