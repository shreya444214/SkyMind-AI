import { create } from 'zustand';

export interface User {
  id: string;
  email: string;
  full_name: string;
  role: string;
  avatar_url?: string;
}

interface AuthState {
  token: string | null;
  refreshToken: string | null;
  user: User | null;
  login: (token: string, refreshToken: string, user: User) => void;
  logout: () => void;
}

const DEFAULT_DEMO_USER: User = {
  id: 'demo-admin-1',
  email: 'admin@skymind.ai',
  full_name: 'Operations Chief Admin',
  role: 'admin',
};

const DEFAULT_DEMO_TOKEN = 'demo-access-token-skymind-2026';

export const useAuthStore = create<AuthState>((set) => {
  // Helper to load safely from localStorage in browser environment
  const getStorageItem = (key: string): string | null => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem(key) || DEFAULT_DEMO_TOKEN;
    }
    return DEFAULT_DEMO_TOKEN;
  };

  const getStorageUser = (): User | null => {
    if (typeof window !== 'undefined') {
      const u = localStorage.getItem('user');
      if (u) {
        try {
          return JSON.parse(u);
        } catch {
          return DEFAULT_DEMO_USER;
        }
      }
    }
    return DEFAULT_DEMO_USER;
  };

  return {
    token: getStorageItem('token'),
    refreshToken: getStorageItem('refreshToken') || 'demo-refresh-token',
    user: getStorageUser(),
    login: (token, refreshToken, user) => {
      if (typeof window !== 'undefined') {
        localStorage.setItem('token', token);
        localStorage.setItem('refreshToken', refreshToken);
        localStorage.setItem('user', JSON.stringify(user));
      }
      set({ token, refreshToken, user });
    },
    logout: () => {
      if (typeof window !== 'undefined') {
        localStorage.removeItem('token');
        localStorage.removeItem('refreshToken');
        localStorage.removeItem('user');
      }
      set({ token: DEFAULT_DEMO_TOKEN, refreshToken: 'demo-refresh-token', user: DEFAULT_DEMO_USER });
    },
  };
});

// Selector for authenticated state
export const useIsAuthenticated = () => {
  return useAuthStore((state) => !!state.token);
};
