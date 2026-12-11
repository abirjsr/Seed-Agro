/// <reference types="vite/client" />
import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  ClerkProvider,
  useUser,
  useClerk,
  useAuth as useClerkAuth
} from '@clerk/react';

export const AUTHORIZED_EMAIL = 'sujalaseed@gmail.com';

export type AccessStatus = 'idle' | 'checking' | 'approved' | 'pending' | 'rejected';

export interface AppUser {
  uid: string;
  email: string;
  displayName: string;
  isMasterAdmin: boolean;
  photoURL?: string;
  avatarColor?: string;
}

interface AuthContextType {
  user: AppUser | null;
  loading: boolean;
  clerkEnabled: boolean;
  accessStatus: AccessStatus;
  pendingRequestsCount: number;
  error: string | null;
  clearError: () => void;
  refreshAccessStatus: () => Promise<void>;
  getAuthHeaders: () => Promise<Record<string, string>>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const ClerkAuthBridge: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user: clerkUser, isLoaded: userLoaded } = useUser();
  const { isLoaded: authLoaded, getToken } = useClerkAuth();
  const { signOut } = useClerk();
  const [error, setError] = useState<string | null>(null);
  const [accessStatus, setAccessStatus] = useState<AccessStatus>('idle');
  const [pendingRequestsCount, setPendingRequestsCount] = useState<number>(0);

  const loading = !userLoaded || !authLoaded;

  const userEmail = clerkUser
    ? (
        clerkUser.primaryEmailAddress?.emailAddress ||
        clerkUser.emailAddresses?.[0]?.emailAddress ||
        ''
      )
        .trim()
        .toLowerCase()
    : '';

  const isMasterAdmin = Boolean(userEmail && userEmail === AUTHORIZED_EMAIL);

  const user: AppUser | null = clerkUser
    ? {
        uid: clerkUser.id,
        email: userEmail,
        displayName:
          clerkUser.fullName ||
          clerkUser.firstName ||
          clerkUser.username ||
          userEmail.split('@')[0] ||
          'Staff User',
        isMasterAdmin,
        photoURL: clerkUser.imageUrl || undefined,
        avatarColor: isMasterAdmin ? 'bg-emerald-600' : 'bg-blue-600'
      }
    : null;

  const getAuthHeaders = useCallback(async (): Promise<Record<string, string>> => {
    try {
      const token = await getToken();
      if (token) {
        return { Authorization: `Bearer ${token}` };
      }
    } catch {
      // Ignore token retrieval error
    }
    return {};
  }, [getToken]);

  const checkAccess = useCallback(async () => {
    if (!clerkUser) {
      setAccessStatus('idle');
      setPendingRequestsCount(0);
      return;
    }

    if (!isMasterAdmin) {
      setAccessStatus((prev) => (prev === 'approved' || prev === 'rejected' ? prev : 'checking'));
    }

    try {
      const token = await getToken();
      if (!token) {
        setAccessStatus(isMasterAdmin ? 'approved' : 'pending');
        return;
      }

      const res = await fetch('/api/access/check', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          email: userEmail,
          displayName:
            clerkUser.fullName ||
            clerkUser.firstName ||
            clerkUser.username ||
            userEmail.split('@')[0] ||
            '',
          photoUrl: clerkUser.imageUrl || null
        })
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data?.error || 'Unable to verify dashboard permission.');
        setAccessStatus(isMasterAdmin ? 'approved' : 'pending');
        return;
      }

      setError(null);
      if (isMasterAdmin || data.isMasterAdmin) {
        setAccessStatus('approved');
        setPendingRequestsCount(typeof data.pendingCount === 'number' ? data.pendingCount : 0);
      } else if (data.status === 'approved') {
        setAccessStatus('approved');
      } else if (data.status === 'rejected') {
        setAccessStatus('rejected');
      } else {
        setAccessStatus('pending');
      }
    } catch {
      setError('Unable to reach server to check approval status.');
      setAccessStatus(isMasterAdmin ? 'approved' : 'pending');
    }
  }, [clerkUser, getToken, isMasterAdmin, userEmail]);

  useEffect(() => {
    if (loading) return;
    if (!clerkUser) {
      setAccessStatus('idle');
      setPendingRequestsCount(0);
      return;
    }
    if (isMasterAdmin) {
      setAccessStatus('approved');
    } else {
      setAccessStatus('checking');
    }
    checkAccess();
  }, [loading, clerkUser?.id, isMasterAdmin, checkAccess]);

  const logout = async () => {
    setError(null);
    setAccessStatus('idle');
    setPendingRequestsCount(0);
    try {
      await signOut({ redirectUrl: '/' });
    } catch (err: any) {
      setError(err?.message || 'Failed to sign out.');
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        clerkEnabled: true,
        accessStatus,
        pendingRequestsCount,
        error,
        clearError: () => setError(null),
        refreshAccessStatus: checkAccess,
        getAuthHeaders,
        logout
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const envKey = (import.meta.env.VITE_CLERK_PUBLISHABLE_KEY || '').trim();
  const [publishableKey, setPublishableKey] = useState<string>(envKey);
  const [configLoaded, setConfigLoaded] = useState<boolean>(Boolean(envKey));

  useEffect(() => {
    if (envKey) return;
    let active = true;
    fetch('/api/auth/config')
      .then((res) => (res.ok ? res.json() : { publishableKey: '' }))
      .then((data) => {
        if (!active) return;
        const key = typeof data?.publishableKey === 'string' ? data.publishableKey.trim() : '';
        if (key && key !== 'MY_CLERK_PUBLISHABLE_KEY') {
          setPublishableKey(key);
        }
      })
      .catch(() => {
        // Ignore config fetch failure; login screen will display setup instructions
      })
      .finally(() => {
        if (active) setConfigLoaded(true);
      });
    return () => {
      active = false;
    };
  }, [envKey]);

  const isValidClerkKey =
    publishableKey.startsWith('pk_test_') || publishableKey.startsWith('pk_live_');

  if (!configLoaded) {
    return (
      <AuthContext.Provider
        value={{
          user: null,
          loading: true,
          clerkEnabled: false,
          accessStatus: 'idle',
          pendingRequestsCount: 0,
          error: null,
          clearError: () => {},
          refreshAccessStatus: async () => {},
          getAuthHeaders: async () => ({}),
          logout: async () => {}
        }}
      >
        {children}
      </AuthContext.Provider>
    );
  }

  if (!isValidClerkKey) {
    return (
      <AuthContext.Provider
        value={{
          user: null,
          loading: false,
          clerkEnabled: false,
          accessStatus: 'idle',
          pendingRequestsCount: 0,
          error: null,
          clearError: () => {},
          refreshAccessStatus: async () => {},
          getAuthHeaders: async () => ({}),
          logout: async () => {}
        }}
      >
        {children}
      </AuthContext.Provider>
    );
  }

  return (
    <ClerkProvider publishableKey={publishableKey} afterSignOutUrl="/">
      <ClerkAuthBridge>{children}</ClerkAuthBridge>
    </ClerkProvider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
