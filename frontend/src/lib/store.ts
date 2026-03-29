import { create } from 'zustand';
import Cookies from 'js-cookie';
import { api } from './api';

interface AuthState {
  isAuthenticated: boolean;
  token: string | null;
  login: (token: string) => void;
  logout: () => void;
  checkAuth: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  isAuthenticated: false,
  token: null,
  login: (token: string) => {
    Cookies.set('token', token, { expires: 7 }); // 7 days
    set({ isAuthenticated: true, token });
  },
  logout: () => {
    Cookies.remove('token');
    set({ isAuthenticated: false, token: null });
    window.location.href = '/login';
  },
  checkAuth: () => {
    const token = Cookies.get('token');
    if (token) {
      set({ isAuthenticated: true, token });
    } else {
      set({ isAuthenticated: false, token: null });
    }
  }
}));
