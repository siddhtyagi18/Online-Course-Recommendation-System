import { createContext, useContext, useEffect, useState } from 'react';
import { authService } from '../services/coursewiseService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const raw = localStorage.getItem('cw_user');
    return raw ? JSON.parse(raw) : null;
  });
  const [loading, setLoading] = useState(Boolean(localStorage.getItem('cw_token')));

  useEffect(() => {
    const token = localStorage.getItem('cw_token');
    if (!token) {
      setLoading(false);
      return;
    }
    authService
      .me()
      .then((me) => {
        setUser(me);
        localStorage.setItem('cw_user', JSON.stringify(me));
      })
      .catch(() => {
        localStorage.removeItem('cw_token');
        localStorage.removeItem('cw_user');
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  const persistAuth = (authData) => {
    localStorage.setItem('cw_token', authData.token);
    localStorage.setItem('cw_user', JSON.stringify(authData.user));
    setUser(authData.user);
    return authData.user;
  };

  const login = async (credentials) => {
    const res = await authService.login(credentials);
    return persistAuth(res);
  };

  const register = async (payload) => {
    const res = await authService.register(payload);
    return persistAuth(res);
  };

  const refreshUser = async () => {
    const me = await authService.me();
    setUser(me);
    localStorage.setItem('cw_user', JSON.stringify(me));
    return me;
  };

  const logout = () => {
    localStorage.removeItem('cw_token');
    localStorage.removeItem('cw_user');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
