import axios from 'axios';

const api = axios.create({
    baseURL: '/api',
    headers: { 'Content-Type': 'application/json' },
});

// Request interceptor
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('accessToken');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

// Response interceptor with token refresh
api.interceptors.response.use(
    (response) => response,
    async (error) => {
        const originalRequest = error.config;

        if (error.response?.status === 401 && !originalRequest._retry) {
            originalRequest._retry = true;

            try {
                const refreshToken = localStorage.getItem('refreshToken');
                if (refreshToken) {
                    const response = await axios.post('/api/auth/refresh', { refreshToken });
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

// Dashboard API
export const dashboardAPI = {
    getAdminStats: () => api.get('/dashboard/admin/stats'),
    getDoctorStats: () => api.get('/dashboard/doctor/stats'),
    getReceptionistStats: () => api.get('/dashboard/receptionist/stats'),
    getLabStats: () => api.get('/dashboard/lab/stats'),
};

// Admin API
export const adminAPI = {
    getUsers: (params) => api.get('/admin/users', { params }),
    createUser: (data) => api.post('/admin/users', data),
    updateUser: (id, data) => api.put(`/admin/users/${id}`, data),
    getDepartments: () => api.get('/admin/departments'),
    createDepartment: (data) => api.post('/admin/departments', data),
    getReports: (type, params) => api.get(`/admin/reports/${type}`, { params }),
    getAuditLogs: (params) => api.get('/admin/audit', { params }),
};

// Doctor API
export const doctorAPI = {
    getTodayAppointments: () => api.get('/doctor/appointments/today'),
    getUpcomingAppointments: (days) => api.get('/doctor/appointments/upcoming', { params: { days } }),
    startConsultation: (id) => api.patch(`/doctor/appointments/${id}/start`),
    completeConsultation: (id) => api.patch(`/doctor/appointments/${id}/complete`),
    getPatientHistory: (id) => api.get(`/doctor/patients/${id}/history`),
    createConsultation: (data) => api.post('/doctor/consultations/create', data),
    createPrescription: (data) => api.post('/doctor/prescriptions/create', data),
    orderLabTests: (data) => api.post('/doctor/lab/order', data),
};

// Receptionist API
export const receptionistAPI = {
    searchPatients: (q) => api.get('/receptionist/patients/search', { params: { q } }),
    registerPatient: (data) => api.post('/receptionist/patients/register', data),
    getPatient: (id) => api.get(`/receptionist/patients/${id}`),
    getTodayAppointments: () => api.get('/receptionist/appointments/today'),
    bookAppointment: (data) => api.post('/receptionist/appointments/book', data),
    checkInPatient: (id) => api.patch(`/receptionist/appointments/${id}/checkin`),
    cancelAppointment: (id) => api.patch(`/receptionist/appointments/${id}/cancel`),
    getCurrentQueue: (doctorId) => api.get('/receptionist/tokens/current', { params: { doctorId } }),
    generateInvoice: (data) => api.post('/receptionist/billing/generate', data),
    processPayment: (data) => api.post('/receptionist/billing/payment/process', data),
    getAvailableDoctors: (departmentId) => api.get('/receptionist/doctors/available', { params: { departmentId } }),
    getDoctorSlots: (id, date) => api.get(`/receptionist/doctors/${id}/slots`, { params: { date } }),
};

// Lab API
export const labAPI = {
    getPendingTests: () => api.get('/lab/tests/pending'),
    getAssignedTests: () => api.get('/lab/tests/assigned'),
    assignTest: (id) => api.patch(`/lab/tests/${id}/assign`),
    startProcessing: (id) => api.patch(`/lab/tests/${id}/start`),
    uploadResult: (data) => api.post('/lab/results/upload', data, { headers: { 'Content-Type': 'multipart/form-data' } }),
    markComplete: (id, data) => api.patch(`/lab/results/${id}/complete`, data),
};
