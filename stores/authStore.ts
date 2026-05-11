import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const AUTH_STORAGE_KEY = 'auth-storage';

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      hasHydrated: false,
      token: null,
      user: null,
      token_cfm: null,
      authProvider: null,
      setToken: (token) => set({ token }),
      setUser: (user) => set({ user }),
      setSession: ({ token, user, authProvider }) => set({ token, user, authProvider }),
      clearAuth: () => set({ token: null, user: null, authProvider: null }),
      clearStore: (reason = 'clearStore') => get().clearAuth(reason),
      setToken_cfm: (token_cfm) => set({ token_cfm }),
      setAuthProvider: (authProvider) => set({ authProvider }),
      setHasHydrated: (hasHydrated) => set({ hasHydrated }),
    }),
    {
      name: AUTH_STORAGE_KEY,
      storage: createJSONStorage(() => AsyncStorage),
      partialize: ({ token, user, token_cfm, authProvider }) => ({
        token,
        user,
        token_cfm,
        authProvider,
      }),
      onRehydrateStorage: () => (state, error) => {
        if (state) {
          state.setHasHydrated(true);
          return;
        }

        useAuthStore.setState({ hasHydrated: true });
      },
    }
  )
);

export type AuthProvider = 'email' | 'google' | null;

export interface User {
  _id: string;
  createdAt: string;
  updatedAt: string;
  username: string;
  firstName: string;
  lastName: string;
  photoUrl: string;
  phone: string;
  identificationNumber: string;
  email: string;
  availability: {
    monday: object[];
    tuesday: object[];
    wednesday: object[];
    thursday: object[];
    friday: object[];
    saturday: object[];
    sunday: object[];
  };
  addresses: {
    _id: string;
    createdAt: string;
    updatedAt: string;
    userId: string;
    queryBaseString: string;
    name: string;
    default: boolean;
    street: string;
    number: string;
    city: string;
    state: string;
    latitude: string;
    longitude: string;
  }[];
}

interface AuthState {
  hasHydrated: boolean;
  token: string | null;
  user: User | null;
  token_cfm: string | null;
  authProvider: AuthProvider;
  setSession: (session: AuthSession) => void;
  setToken: (token: string) => void;
  setUser: (user: User | null) => void;
  clearAuth: (reason?: string) => void;
  clearStore: (reason?: string) => void;
  setToken_cfm: (token_cfm: string) => void;
  setAuthProvider: (authProvider: Exclude<AuthProvider, null>) => void;
  setHasHydrated: (hasHydrated: boolean) => void;
}

export interface AuthSession {
  token: string;
  user: User | null;
  authProvider: Exclude<AuthProvider, null>;
}
