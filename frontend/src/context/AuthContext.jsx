import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../utils/api.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [isAdmin, setIsAdmin] = useState(false);
  const [checking, setChecking] = useState(true);

  // ✅ Check session (VERIFY)
  const checkAuth = useCallback(async () => {
    try {
      const res = await api.get('/auth/verify', {
        withCredentials: true, // 🔥 IMPORTANT
      });

      if (res.data?.authenticated) {
        setIsAdmin(true);
      } else {
        setIsAdmin(false);
      }
    } catch {
      setIsAdmin(false);
    } finally {
      setChecking(false);
    }
  }, []);

  useEffect(() => { checkAuth(); }, [checkAuth]);

  // ✅ LOGIN
  const login = async (password) => {
    const { data } = await api.post('/auth/login', { password }, {
      withCredentials: true, // 🔥 IMPORTANT
    });

    if (data.success) {
      setIsAdmin(true);
    }
  };

  // ✅ LOGOUT
  const logout = async () => {
    try {
      await api.post('/auth/logout', {}, {
        withCredentials: true, // 🔥 IMPORTANT
      });
    } catch {
      // ignore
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