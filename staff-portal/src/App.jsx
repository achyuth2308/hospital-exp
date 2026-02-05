import { Routes, Route, Navigate } from 'react-router-dom';
import { useEffect } from 'react';
import useAuthStore from './store/authStore';

// Layout
import DashboardLayout from './components/Layout/DashboardLayout';

// Auth
import LoginPage from './pages/LoginPage';
import ProtectedRoute from './components/ProtectedRoute';

// Dashboard pages
import AdminDashboard from './pages/admin/DashboardPage';
import DoctorDashboard from './pages/doctor/DashboardPage';
import ReceptionistDashboard from './pages/receptionist/DashboardPage';
import LabDashboard from './pages/lab/DashboardPage';

function App() {
    const { isAuthenticated, user, fetchProfile } = useAuthStore();

    useEffect(() => {
        fetchProfile();
    }, []);

    // Redirect to role-specific dashboard
    const getRoleDashboard = () => {
        switch (user?.role) {
            case 'admin': return '/admin/dashboard';
            case 'doctor': return '/doctor/dashboard';
            case 'receptionist': return '/receptionist/dashboard';
            case 'lab_technician': return '/lab/dashboard';
            default: return '/login';
        }
    };

    return (
        <Routes>
            {/* Public Routes */}
            <Route path="/login" element={
                isAuthenticated ? <Navigate to={getRoleDashboard()} replace /> : <LoginPage />
            } />

            {/* Protected Routes */}
            <Route element={<ProtectedRoute />}>
                <Route element={<DashboardLayout />}>
                    {/* Admin Routes */}
                    <Route path="/admin/*" element={<ProtectedRoute allowedRoles={['admin']} />}>
                        <Route path="dashboard" element={<AdminDashboard />} />
                        <Route path="users" element={<div>Users Management</div>} />
                        <Route path="departments" element={<div>Departments</div>} />
                        <Route path="reports" element={<div>Reports</div>} />
                        <Route path="audit" element={<div>Audit Logs</div>} />
                    </Route>

                    {/* Doctor Routes */}
                    <Route path="/doctor/*" element={<ProtectedRoute allowedRoles={['doctor']} />}>
                        <Route path="dashboard" element={<DoctorDashboard />} />
                        <Route path="appointments" element={<div>Appointments</div>} />
                        <Route path="patients" element={<div>Patient History</div>} />
                        <Route path="prescriptions" element={<div>Prescriptions</div>} />
                    </Route>

                    {/* Receptionist Routes */}
                    <Route path="/receptionist/*" element={<ProtectedRoute allowedRoles={['receptionist', 'admin']} />}>
                        <Route path="dashboard" element={<ReceptionistDashboard />} />
                        <Route path="patients" element={<div>Patient Registration</div>} />
                        <Route path="appointments" element={<div>Appointments</div>} />
                        <Route path="billing" element={<div>Billing</div>} />
                    </Route>

                    {/* Lab Routes */}
                    <Route path="/lab/*" element={<ProtectedRoute allowedRoles={['lab_technician', 'admin']} />}>
                        <Route path="dashboard" element={<LabDashboard />} />
                        <Route path="pending" element={<div>Pending Tests</div>} />
                        <Route path="upload" element={<div>Upload Results</div>} />
                    </Route>
                </Route>
            </Route>

            {/* Default redirect */}
            <Route path="/" element={
                isAuthenticated ? <Navigate to={getRoleDashboard()} replace /> : <Navigate to="/login" replace />
            } />

            {/* 404 */}
            <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
    );
}

export default App;
