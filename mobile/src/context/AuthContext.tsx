import React, { createContext, useState, useContext, useEffect } from 'react';
import * as SecureStore from 'expo-secure-store';
import api, { setAuthToken } from '../services/api';
import { registerForPushNotificationsAsync, updatePushTokenOnBackend } from '../services/notifications';

import { User } from '../types/api-types';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  activeSiteId: string | null;
  signIn: (token: string, userData: User) => Promise<void>;
  signOut: () => Promise<void>;
  switchSite: (siteId: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [activeSiteId, setActiveSiteId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const token = await SecureStore.getItemAsync('token');
        if (token) {
          const res = await api.get('/users/me');
          setUser(res.data);
          
          const savedSiteId = await SecureStore.getItemAsync('active_site_id');
          setActiveSiteId(savedSiteId || res.data.siteId);

          // Background registration
          registerForPushNotificationsAsync().then(token => {
            if (token) updatePushTokenOnBackend(token);
          });
        }
      } catch (err) {
        console.error('Auth verification failed', err);
        await signOut();
      } finally {
        setLoading(false);
      }
    };
    checkAuth();
  }, []);

  const signIn = async (token: string, userData: User) => {
    await setAuthToken(token);
    setUser(userData);
    await SecureStore.setItemAsync('active_site_id', userData.siteId);
    setActiveSiteId(userData.siteId);
    
    // Background registration
    registerForPushNotificationsAsync().then(token => {
      if (token) updatePushTokenOnBackend(token);
    });
  };

  const signOut = async () => {
    await setAuthToken(null);
    await SecureStore.deleteItemAsync('active_site_id');
    setUser(null);
    setActiveSiteId(null);
  };

  const switchSite = async (siteId: string) => {
    await SecureStore.setItemAsync('active_site_id', siteId);
    setActiveSiteId(siteId);
  };

  return (
    <AuthContext.Provider value={{ user, loading, activeSiteId, signIn, signOut, switchSite }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
