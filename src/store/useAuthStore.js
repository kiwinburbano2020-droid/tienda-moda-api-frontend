import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'https://tienda-moda-api.onrender.com/api/v1';

export const DEFAULT_AVATAR =
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80';

export const useAuthStore = create(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      loading: false,
      error: null,

      setAuth: (user, token) => {
        if (token) localStorage.setItem('token', token);
        set({ user: user ? { ...user, avatar: user.avatar || '' } : null, token, error: null });
      },

      updateUser: (partialUser) => {
        const current = get().user;
        if (!current) return;
        set({ user: { ...current, ...partialUser } });
      },

      login: async (email, password) => {
        set({ loading: true, error: null });
        try {
          const { data } = await axios.post(`${API_URL}/auth/login`, { email, password });
          const token = data.token;
          const user = data.data?.user ? { ...data.data.user, avatar: data.data.user.avatar || '' } : null;
          localStorage.setItem('token', token);
          set({ user, token, loading: false });
          return { ok: true, user };
        } catch (err) {
          const message = err.response?.data?.message || 'Error al iniciar sesión';
          set({ error: message, loading: false });
          return { ok: false, message };
        }
      },

      register: async (name, email, password) => {
        set({ loading: true, error: null });
        try {
          const { data } = await axios.post(`${API_URL}/auth/register`, { name, email, password });
          const token = data.token;
          const user = data.data?.user ? { ...data.data.user, avatar: data.data.user.avatar || '' } : null;
          localStorage.setItem('token', token);
          set({ user, token, loading: false });
          return { ok: true, user };
        } catch (err) {
          const message = err.response?.data?.message || 'Error al registrarse';
          set({ error: message, loading: false });
          return { ok: false, message };
        }
      },

      logout: () => {
        localStorage.removeItem('token');
        set({ user: null, token: null, error: null });
      },
    }),
    {
      name: 'tienda-moda-auth',
      partialize: (state) => ({ user: state.user, token: state.token }),
    }
  )
);
