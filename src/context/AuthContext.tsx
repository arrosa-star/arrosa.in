import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { apiFetch } from '../lib/api';
import type { BusinessProfile, User } from '../types';

interface AuthContextValue {
  user: User | null;
  businessProfile: BusinessProfile | null;
  loading: boolean;
  refreshAuth: () => Promise<void>;
  setUser: React.Dispatch<React.SetStateAction<User | null>>;
  setBusinessProfile: React.Dispatch<React.SetStateAction<BusinessProfile | null>>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [businessProfile, setBusinessProfile] = useState<BusinessProfile | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshAuth = useCallback(async () => {
    try {
      const data = await apiFetch<{ user: User; businessProfile: BusinessProfile | null }>(
        '/api/auth/me'
      );
      setUser(data.user);
      setBusinessProfile(data.businessProfile);
    } catch {
      setUser(null);
      setBusinessProfile(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshAuth();
  }, [refreshAuth]);

  const logout = useCallback(async () => {
    try {
      await apiFetch('/api/auth/logout', { method: 'POST' });
    } finally {
      setUser(null);
      setBusinessProfile(null);
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        businessProfile,
        loading,
        refreshAuth,
        setUser,
        setBusinessProfile,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
