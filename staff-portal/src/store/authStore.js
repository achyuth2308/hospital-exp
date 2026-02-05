import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import api from './api';

const useAuthStore = create(
    persist(
        (set, get) => ({
            user: null,
            isAuthenticated: false,
            isLoading: false,
            error: null,

            // Login
            login: async (email, password) => {
                set({ isLoading: true, error: null });
                try {
                    const response = await api.post('/auth/login', { email, password });
                    const { user, accessToken, refreshToken } = response.data.data;

                    // Staff portal only - check if not patient
                    if (user.role === 'patient') {
                        throw new Error('Access denied. Please use the patient portal.');
                    }

                    localStorage.setItem('accessToken', accessToken);
                    localStorage.setItem('refreshToken', refreshToken);

                    set({ user, isAuthenticated: true, isLoading: false });
                    return { success: true };
                } catch (error) {
                    const message = error.response?.data?.error?.message || error.message || 'Login failed';
                    set({ error: message, isLoading: false });
                    return { success: false, error: message };
                }
            },

            // Logout
            logout: async () => {
                try {
                    await api.post('/auth/logout', { refreshToken: localStorage.getItem('refreshToken') });
                } catch (error) {
                    // Ignore errors
                } finally {
                    localStorage.removeItem('accessToken');
                    localStorage.removeItem('refreshToken');
                    set({ user: null, isAuthenticated: false });
                }
            },

            // Fetch profile
            fetchProfile: async () => {
                const token = localStorage.getItem('accessToken');
                if (!token) return;

                set({ isLoading: true });
                try {
                    const response = await api.get('/auth/profile');
                    set({ user: response.data.data, isAuthenticated: true, isLoading: false });
                } catch (error) {
                    localStorage.removeItem('accessToken');
                    localStorage.removeItem('refreshToken');
                    set({ user: null, isAuthenticated: false, isLoading: false });
                }
            },

            clearError: () => set({ error: null }),
        }),
        {
            name: 'staff-auth',
            partialize: (state) => ({ user: state.user, isAuthenticated: state.isAuthenticated }),
        }
    )
);

export default useAuthStore;
