import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import type { UserProfile } from '../types/domain.ts';

interface AuthContextValue {
  profile: UserProfile | null;
  loading: boolean;
  authFetch: (input: string, init?: RequestInit) => Promise<Response>;
  loginWithEmail: (email: string, password: string) => Promise<UserProfile>;
  bootstrapAdmin: (fullName: string, email: string, password: string) => Promise<UserProfile>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  // Keep Bearer token strictly in memory; HttpOnly session cookie restores session on refresh
  const memoryTokenRef = useRef<string | null>(null);

  const authFetch = useCallback(async (input: string, init: RequestInit = {}): Promise<Response> => {
    const headers = new Headers(init.headers);
    if (memoryTokenRef.current) {
      headers.set('Authorization', `Bearer ${memoryTokenRef.current}`);
    }
    if (typeof init.body === 'string' && !headers.has('Content-Type')) {
      headers.set('Content-Type', 'application/json');
    }
    return fetch(input, { ...init, headers, credentials: 'include' });
  }, []);

  const refreshProfile = useCallback(async () => {
    try {
      const headers = new Headers();
      if (memoryTokenRef.current) {
        headers.set('Authorization', `Bearer ${memoryTokenRef.current}`);
      }
      const res = await fetch('/api/auth/me', {
        headers,
        credentials: 'include',
      });
      if (!res.ok) {
        setProfile(null);
        return;
      }
      const data = await res.json();
      setProfile((data.profile as UserProfile) ?? null);
    } catch {
      setProfile(null);
    }
  }, []);

  useEffect(() => {
    let active = true;
    refreshProfile().finally(() => {
      if (active) setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [refreshProfile]);

  const loginWithEmail = useCallback(async (email: string, password: string): Promise<UserProfile> => {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'Email atau kata sandi tidak sesuai.');
    }
    memoryTokenRef.current = data.token;
    setProfile(data.profile);
    return data.profile as UserProfile;
  }, []);

  const bootstrapAdmin = useCallback(
    async (fullName: string, email: string, password: string): Promise<UserProfile> => {
      const res = await fetch('/api/auth/bootstrap-admin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ fullName, email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Gagal menyiapkan akun administrator.');
      }
      memoryTokenRef.current = data.token;
      setProfile(data.profile);
      return data.profile as UserProfile;
    },
    [],
  );

  const logout = useCallback(async () => {
    memoryTokenRef.current = null;
    setProfile(null);
    try {
      await fetch('/api/auth/logout', {
        method: 'POST',
        credentials: 'include',
      });
    } catch {
      // Ignore network errors during logout cleanup
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{
        profile,
        loading,
        authFetch,
        loginWithEmail,
        bootstrapAdmin,
        logout,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return ctx;
}
