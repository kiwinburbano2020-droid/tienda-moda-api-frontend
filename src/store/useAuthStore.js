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
        const savedAvatars = JSON.parse(localStorage.getItem('user_avatars') || '{}');
        const avatar = user?.avatar || (user?.email ? savedAvatars[user.email] : null);
        set({ user: user ? { ...user, avatar } : null, token, error: null });
      },

      updateUser: (partialUser) => {
        const current = get().user;
        if (!current) return;
        const updated = { ...current, ...partialUser };
        if (updated.email && updated.avatar) {
          const savedAvatars = JSON.parse(localStorage.getItem('user_avatars') || '{}');
          savedAvatars[updated.email] = updated.avatar;
          localStorage.setItem('user_avatars', JSON.stringify(savedAvatars));
        }
        set({ user: updated });
      },

      login: async (email, password) => {
        set({ loading: true, error: null });
        try {
          const { data } = await axios.post(`${API_URL}/auth/login`, { email, password });
          const token = data.token;
          const rawUser = data.data?.user || null;
          const savedAvatars = JSON.parse(localStorage.getItem('user_avatars') || '{}');
          const user = rawUser
            ? { ...rawUser, avatar: rawUser.avatar || savedAvatars[rawUser.email] || '' }
            : null;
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
          const rawUser = data.data?.user || null;
          const savedAvatars = JSON.parse(localStorage.getItem('user_avatars') || '{}');
          const user = rawUser
            ? { ...rawUser, avatar: rawUser.avatar || savedAvatars[rawUser.email] || '' }
            : null;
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
