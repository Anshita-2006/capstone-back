import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import axiosClient from '../api/axiosClient';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('cartaura_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [loading, setLoading] = useState(true);

  const persistSession = (userData, token) => {
    setUser(userData);
    if (token) localStorage.setItem('cartaura_token', token);
    if (userData) localStorage.setItem('cartaura_user', JSON.stringify(userData));
  };

  const clearSession = () => {
    setUser(null);
    localStorage.removeItem('cartaura_token');
    localStorage.removeItem('cartaura_user');
  };

  const refreshUser = useCallback(async () => {
    const token = localStorage.getItem('cartaura_token');
    if (!token) {
      setLoading(false);
      return;
    }
    try {
      const { data } = await axiosClient.get('/auth/me');
      persistSession(data.user, null);
    } catch {
      clearSession();
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const login = async (email, password) => {
    const { data } = await axiosClient.post('/auth/login', { email, password });
    persistSession(data.user, data.token);
    return data.user;
  };

  const register = async (payload) => {
    const { data } = await axiosClient.post('/auth/register', payload);
    persistSession(data.user, data.token);
    return data.user;
  };

  const logout = async () => {
    try {
      await axiosClient.post('/auth/logout');
    } catch {
      // Ignore network errors during logout cleanup
    } finally {
      clearSession();
    }
  };

  const updateUser = (updatedUser) => {
    persistSession(updatedUser, null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: Boolean(user),
        isAdmin: user?.role === 'admin',
        login,
        register,
        logout,
        refreshUser,
        updateUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
