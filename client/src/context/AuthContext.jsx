import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { authApi, publicApi } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [systemStatus, setSystemStatus] = useState({
    demoMode: true,
    ai: { provider: 'mock', isDemoAi: true },
  });
  const [loading, setLoading] = useState(true);

  const loadSystemStatus = useCallback(async () => {
    try {
      const res = await publicApi.getStatus();
      if (res?.data) setSystemStatus(res.data);
    } catch {
      // Keep default indicator if offline
    }
  }, []);

  const refreshProfile = useCallback(async () => {
    const token = localStorage.getItem('nd_token');
    if (!token) {
      setUser(null);
      setNotifications([]);
      setLoading(false);
      return;
    }
    try {
      const res = await authApi.me();
      setUser(res.data.user);
      setNotifications(res.data.notifications || []);
    } catch {
      localStorage.removeItem('nd_token');
      setUser(null);
      setNotifications([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSystemStatus();
    refreshProfile();
  }, [loadSystemStatus, refreshProfile]);

  const login = async (email, password) => {
    const res = await authApi.login({ email, password });
    localStorage.setItem('nd_token', res.data.token);
    setUser(res.data.user);
    await refreshProfile();
    return res.data.user;
  };

  const register = async (payload) => {
    const res = await authApi.register(payload);
    localStorage.setItem('nd_token', res.data.token);
    setUser(res.data.user);
    await refreshProfile();
    return res.data.user;
  };

  const logout = async () => {
    try {
      await authApi.logout();
    } catch {
      // ignore
    }
    localStorage.removeItem('nd_token');
    setUser(null);
    setNotifications([]);
  };

  const markNotificationRead = async (id) => {
    try {
      await authApi.markNotificationRead(id);
      setNotifications((prev) =>
        prev.map((n) => (n._id === id ? { ...n, read: true } : n))
      );
    } catch {
      // ignore
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        notifications,
        systemStatus,
        loading,
        login,
        register,
        logout,
        refreshProfile,
        loadSystemStatus,
        markNotificationRead,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
