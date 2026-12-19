import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { authApi } from '../api/authApi';
import { setUnauthorizedHandler } from '../api/axiosClient';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sessionMessage, setSessionMessage] = useState('');

  const expireSession = useCallback((message) => {
    setUser(null);
    setSessionMessage(message);
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(expireSession);
    authApi.me().then((result) => setUser(result.data)).catch(() => setUser(null)).finally(() => setLoading(false));
  }, [expireSession]);

  const value = useMemo(() => ({
    user,
    loading,
    sessionMessage,
    clearSessionMessage: () => setSessionMessage(''),
    login: async (credentials) => {
      const result = await authApi.login(credentials);
      setUser(result.data);
      setSessionMessage('');
      return result.data;
    },
    register: authApi.register,
    logout: async () => {
      try { await authApi.logout(); } finally { setUser(null); }
    },
    reloadUser: async () => {
      try {
        const result = await authApi.me();
        setUser(result.data);
        return result.data;
      } catch (error) {
        if (error.response?.status === 401) expireSession('Your session has expired. Please log in again.');
        throw error;
      }
    },
  }), [expireSession, loading, sessionMessage, user]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
