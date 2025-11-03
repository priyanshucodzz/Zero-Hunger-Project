import { create } from 'zustand';
import { authAPI } from '@/lib/api';
import socketService from '@/lib/socket';

const useAuthStore = create((set) => ({
  user: null,
  token: localStorage.getItem('token'),
  isAuthenticated: !!localStorage.getItem('token'),
  loading: false,

  login: async (credentials) => {
    set({ loading: true });
    try {
      const response = await authAPI.login(credentials);
      const { user, token } = response.data;
      
      localStorage.setItem('token', token);
      set({ user, token, isAuthenticated: true, loading: false });
      
      // Connect socket
      socketService.connect(token);
      
      return { success: true };
    } catch (error) {
      set({ loading: false });
      return { success: false, error: error.error?.message || 'Login failed' };
    }
  },

  register: async (data) => {
    set({ loading: true });
    try {
      const response = await authAPI.register(data);
      const { user, token } = response.data;
      
      localStorage.setItem('token', token);
      set({ user, token, isAuthenticated: true, loading: false });
      
      socketService.connect(token);
      
      return { success: true };
    } catch (error) {
      set({ loading: false });
      return { success: false, error: error.error?.message || 'Registration failed' };
    }
  },

  logout: () => {
    localStorage.removeItem('token');
    socketService.disconnect();
    set({ user: null, token: null, isAuthenticated: false });
  },

  fetchUser: async () => {
    try {
      const response = await authAPI.getMe();
      set({ user: response.data });
    } catch (error) {
      console.error('Failed to fetch user:', error);
    }
  },
}));

export default useAuthStore;
