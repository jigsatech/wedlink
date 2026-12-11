import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth, logOutFirebase, signInWithGoogle } from '../lib/firebase.ts';
import type { UserProfile } from '../types/domain.ts';

interface AuthContextValue {
  profile: UserProfile | null;
  loading: boolean;
  authFetch: (input: string, init?: RequestInit) => Promise<Response>;
  loginWithGoogle: () => Promise<UserProfile>;
  loginWithEmail: (email: string, password: string) => Promise<UserProfile>;
  bootstrapAdmin: (fullName: string, email: string, password: string) => Promise<UserProfile>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  // Keep server-signed Bearer token strictly in memory (never localStorage/sessionStorage)
  const memoryTokenRef = useRef<string | null>(null);

  const getActiveToken = useCallback(async (): Promise<string | null> => {
    if (memoryTokenRef.current) {
      return memoryTokenRef.current;
    }
    await auth.authStateReady();
    if (auth.currentUser) {
      return auth.currentUser.getIdToken();
    }
    return null;
  }, []);

  const authFetch = useCallback(
    async (input: string, init: RequestInit = {}): Promise<Response> => {
      const token = await getActiveToken();
      if (!token) {
        throw new Error('Sesi belum aktif. Silakan masuk terlebih dahulu.');
      }
      const headers = new Headers(init.headers);
      headers.set('Authorization', `Bearer ${token}`);
      if (typeof init.body === 'string' && !headers.has('Content-Type')) {
        headers.set('Content-Type', 'application/json');
      }
      return fetch(input, { ...init, headers });
    },
    [getActiveToken],
  );

  const fetchMe = useCallback(async (token: string): Promise<UserProfile> => {
    const res = await fetch('/api/auth/me', {
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'Gagal memverifikasi sesi.');
    }
    return data.profile as UserProfile;
  }, []);

  const refreshProfile = useCallback(async () => {
    const token = await getActiveToken();
    if (!token) {
      setProfile(null);
      return;
    }
    try {
      const next = await fetchMe(token);
      setProfile(next);
    } catch {
      setProfile(null);
    }
  }, [fetchMe, getActiveToken]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      if (memoryTokenRef.current) {
        setLoading(false);
        return;
      }
      if (!fbUser) {
        setProfile(null);
        setLoading(false);
        return;
      }
      try {
        const idToken = await fbUser.getIdToken();
        const me = await fetchMe(idToken);
        setProfile(me);
      } catch (err) {
        console.error('Firebase session sync error:', err);
        setProfile(null);
      } finally {
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, [fetchMe]);

  const loginWithGoogle = useCallback(async (): Promise<UserProfile> => {
    memoryTokenRef.current = null;
    const cred = await signInWithGoogle();
    const idToken = await cred.user.getIdToken();
    const me = await fetchMe(idToken);
    setProfile(me);
    return me;
  }, [fetchMe]);

  const loginWithEmail = useCallback(async (email: string, password: string): Promise<UserProfile> => {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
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
    if (auth.currentUser) {
      await logOutFirebase();
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{
        profile,
        loading,
        authFetch,
        loginWithGoogle,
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
