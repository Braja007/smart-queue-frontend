import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../api/axios';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser]   = useState(() => JSON.parse(localStorage.getItem('sq_user') || 'null'));
  const [token, setToken] = useState(() => localStorage.getItem('sq_token') || null);
  const [loading, setLoading] = useState(true);

  // Verify token on mount
  useEffect(() => {
    if (token) {
      api.get('/auth/me')
        .then(r => {
          if (r.data.success) {
            setUser(r.data.data.user);
            localStorage.setItem('sq_user', JSON.stringify(r.data.data.user));
          } else { logout(); }
        })
        .catch(() => logout())
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  const login = useCallback((tokenVal, userData) => {
    localStorage.setItem('sq_token', tokenVal);
    localStorage.setItem('sq_user', JSON.stringify(userData));
    setToken(tokenVal);
    setUser(userData);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('sq_token');
    localStorage.removeItem('sq_user');
    setToken(null);
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, token, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() { return useContext(AuthContext); }
