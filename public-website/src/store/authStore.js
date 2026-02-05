import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { authAPI } from '../services/api';

const useAuthStore = create(
    persist(
        (set, get) => ({
            user: null,
            isAuthenticated: false,
            isLoading: false,
            error: null,

            // Login action
            login: async (email, password) => {
                set({ isLoading: true, error: null });
                try {
                    const response = await authAPI.login({ email, password });
                    const { user, accessToken, refreshToken } = response.data.data;

                    localStorage.setItem('accessToken', accessToken);
                    localStorage.setItem('refreshToken', refreshToken);

                    set({ user, isAuthenticated: true, isLoading: false });
                    return { success: true };
                } catch (error) {
                    const message = error.response?.data?.error?.message || 'Login failed';
                    set({ error: message, isLoading: false });
                    return { success: false, error: message };
                }
            },

            // Register action
            register: async (data) => {
                set({ isLoading: true, error: null });
                try {
                    await authAPI.register(data);
                    set({ isLoading: false });
                    return { success: true };
                } catch (error) {
                    const message = error.response?.data?.error?.message || 'Registration failed';
                    set({ error: message, isLoading: false });
                    return { success: false, error: message };
                }
            },

            // Logout action
            logout: async () => {
                try {
                    await authAPI.logout();
                } catch (error) {
                    // Ignore logout errors
                } finally {
                    localStorage.removeItem('accessToken');
                    localStorage.removeItem('refreshToken');
                    set({ user: null, isAuthenticated: false });
                }
            },

            // Fetch current user profile
            fetchProfile: async () => {
                const token = localStorage.getItem('accessToken');
                if (!token) return;

                set({ isLoading: true });
                try {
                    const response = await authAPI.getProfile();
                    set({ user: response.data.data, isAuthenticated: true, isLoading: false });
                } catch (error) {
                    localStorage.removeItem('accessToken');
                    localStorage.removeItem('refreshToken');
                    set({ user: null, isAuthenticated: false, isLoading: false });
                }
            },

            // Clear error
            clearError: () => set({ error: null }),
        }),
        {
            name: 'auth-storage',
            partialize: (state) => ({ user: state.user, isAuthenticated: state.isAuthenticated }),
        }
    )
);

export default useAuthStore;
