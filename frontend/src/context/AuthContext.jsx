import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../utils/api.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [isAdmin, setIsAdmin] = useState(false);
  const [checking, setChecking] = useState(true);

  // Check cookie-based session on first load
  const checkAuth = useCallback(async () => {
    try {
      await api.get('/auth/verify');
      setIsAdmin(true);
    } catch {
      // 401 = not logged in, that's fine — not an error
      setIsAdmin(false);
    } finally {
      setChecking(false);
    }
  }, []);

  useEffect(() => { checkAuth(); }, [checkAuth]);

  const login = async (password) => {
    // Throws on wrong password — let caller handle toast
    const { data } = await api.post('/auth/login', { password });
    if (data.success) setIsAdmin(true);
  };

  const logout = async () => {
    try {
      await api.post('/auth/logout');
    } catch {
      // Network failure is OK — still clear client state
    } finally {
      setIsAdmin(false);
    }
  };

  return (
    <AuthContext.Provider value={{ isAdmin, checking, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
};
