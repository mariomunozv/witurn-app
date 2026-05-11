import React, { createContext, useCallback, useContext, useMemo } from 'react';

import { logoutSession } from '@/services/auth/session';
import { useAuthStore } from '@/stores/authStore';

type AuthContextType = {
  isAuthenticated: boolean | undefined;
  userEmail: string | null;
  token: string | null;
  login: (token: string, email: string) => Promise<void>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const hasHydrated = useAuthStore((state) => state.hasHydrated);
  const token = useAuthStore((state) => state.token);
  const user = useAuthStore((state) => state.user);
  const setSession = useAuthStore((state) => state.setSession);

  const login = useCallback(async (token: string, _email: string) => {
    const currentAuthProvider = useAuthStore.getState().authProvider ?? 'email';
    const currentUser = useAuthStore.getState().user;

    setSession({
      token,
      authProvider: currentAuthProvider,
      user: currentUser,
    });
  }, [setSession]);

  const logout = useCallback(async () => {
    await logoutSession();
  }, []);

  const value = useMemo(
    () => ({
      isAuthenticated: hasHydrated ? Boolean(token) : undefined,
      userEmail: user?.email ?? null,
      token,
      login,
      logout,
    }),
    [hasHydrated, login, logout, token, user?.email]
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
}
