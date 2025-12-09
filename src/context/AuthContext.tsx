import React, { createContext, useContext, useEffect, useMemo, useState, ReactNode } from 'react';
import { setAuthToken } from '../api/client';

export type AuthUser = {
  id?: string;
  username?: string;
  name: string;
  phone?: string;
  role?: 'farmer' | 'podLeader';
  token?: string;
};

export type AuthContextType = {
  loggedIn: boolean;
  user: AuthUser | null;
  login: (user: AuthUser) => void;
  logout: () => void;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);

  useEffect(() => {
    setAuthToken(user?.token ?? null);
  }, [user?.token]);

  const value = useMemo(
    () => ({
      loggedIn: !!user,
      user,
      login: (nextUser: AuthUser) => {
        setAuthToken(nextUser?.token ?? null);
        setUser(nextUser);
      },
      logout: () => {
        setAuthToken(null);
        setUser(null);
      },
    }),
    [user]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
