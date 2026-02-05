import axios from 'axios';

const API_BASE_URL = '/api';

const api = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Request interceptor - add auth token
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('accessToken');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

// Response interceptor - handle token refresh
api.interceptors.response.use(
    (response) => response,
    async (error) => {
        const originalRequest = error.config;

        if (error.response?.status === 401 && !originalRequest._retry) {
            originalRequest._retry = true;

            try {
                const refreshToken = localStorage.getItem('refreshToken');
                if (refreshToken) {
                    const response = await axios.post(`${API_BASE_URL}/auth/refresh`, { refreshToken });
                    const { accessToken } = response.data.data;

                    localStorage.setItem('accessToken', accessToken);
                    originalRequest.headers.Authorization = `Bearer ${accessToken}`;

                    return api(originalRequest);
                }
            } catch (refreshError) {
                localStorage.removeItem('accessToken');
                localStorage.removeItem('refreshToken');
                window.location.href = '/login';
            }
        }

        return Promise.reject(error);
    }
);

export default api;

// Auth API
export const authAPI = {
    login: (data) => api.post('/auth/login', data),
    register: (data) => api.post('/auth/register', data),
    logout: () => api.post('/auth/logout', { refreshToken: localStorage.getItem('refreshToken') }),
    getProfile: () => api.get('/auth/profile'),
};

// Public API
export const publicAPI = {
    getDepartments: () => api.get('/public/departments'),
    getDoctors: (departmentId) => api.get('/public/doctors', { params: { departmentId } }),
    getDoctorProfile: (id) => api.get(`/public/doctors/${id}`),
    getDoctorSlots: (id, date) => api.get(`/public/doctors/${id}/slots`, { params: { date } }),
    getHospitalInfo: () => api.get('/public/hospital-info'),
};

// Patient API
export const patientAPI = {
    getProfile: () => api.get('/patient/profile'),
    updateProfile: (data) => api.put('/patient/profile/update', data),
    bookAppointment: (data) => api.post('/patient/appointments/book', data),
    getAppointments: (status) => api.get('/patient/appointments/list', { params: { status } }),
    cancelAppointment: (id) => api.patch(`/patient/appointments/${id}/cancel`),
    getConsultations: () => api.get('/patient/history/consultations'),
    getPrescriptions: () => api.get('/patient/history/prescriptions'),
    getLabResults: () => api.get('/patient/history/lab-results'),
    getBills: () => api.get('/patient/bills'),
};

// Dashboard API
export const dashboardAPI = {
    getPatientStats: () => api.get('/dashboard/patient/stats'),
};
