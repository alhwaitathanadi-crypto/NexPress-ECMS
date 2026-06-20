"use client";

import Cookies from 'js-cookie';
import React, { createContext, useContext, useEffect, useState } from 'react';

import { STORAGE_KEYS, ROUTES, DEFAULT_SITE_ID } from '@/constants';
import api from '@/services/api';
import { User } from '@/types';

interface SubscriptionStatus {
  isSubscribed: boolean;
  planType: string;
  currentPeriodEnd: Date | string | null;
}

interface AuthContextType {
  user: User | null;
  subscription: SubscriptionStatus | null;
  loading: boolean;
  logout: () => void;
  refreshUser: () => Promise<void>;
  setUser: (user: User | null) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [subscription, setSubscription] = useState<SubscriptionStatus | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchProfile = async () => {
    const hasRefreshToken = Cookies.get('refresh_token');
    const hasLocalUser = localStorage.getItem(STORAGE_KEYS.USER);
    if (!hasRefreshToken && !hasLocalUser) {
      setLoading(false);
      return;
    }

    try {
      const response = await api.get('/users/me');
      setUser(response.data);

      // Fetch subscription status
      try {
        const subRes = await api.get('/subscriptions/status', {
          params: { siteId: DEFAULT_SITE_ID }
        });
        if (subRes.data) {
          setSubscription({
            isSubscribed: subRes.data.status === 'active',
            planType: subRes.data.planType,
            currentPeriodEnd: subRes.data.currentPeriodEnd
          });
        }
      } catch (subErr: any) {
        console.error('Failed to fetch subscription', subErr);
      }
    } catch (error: any) {
      const status = error?.response?.status;
      console.error('Failed to fetch user profile:', status, error);
      
      // ONLY clear auth if it's a 401 (Unauthorized).
      // 403 means MFA Required (we keep the session).
      // 500 means server error (we keep the session and maybe retry later).
      if (status === 401) {
        Cookies.remove(STORAGE_KEYS.ACCESS_TOKEN);
        localStorage.removeItem(STORAGE_KEYS.USER);
        setUser(null);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const logout = async () => {
    try {
      await api.post('/auth/logout');
    } catch (error) {
      console.error('Logout API call failed', error);
    }
    Cookies.remove(STORAGE_KEYS.ACCESS_TOKEN);
    Cookies.remove('refresh_token');
    localStorage.removeItem(STORAGE_KEYS.USER);
    setUser(null);
    window.location.href = ROUTES.LOGIN;
  };

  return (
    <AuthContext.Provider value={{ user, subscription, loading, logout, refreshUser: fetchProfile, setUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
