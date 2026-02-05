import { useQuery } from '@tanstack/react-query';
import { Users, Calendar, CreditCard, TestTube, TrendingUp, TrendingDown } from 'lucide-react';
import { dashboardAPI } from '../../services/api';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import './DashboardPage.css';

function AdminDashboard() {
    const { data: stats, isLoading } = useQuery({
        queryKey: ['admin-stats'],
        queryFn: () => dashboardAPI.getAdminStats(),
        select: (res) => res.data.data,
        refetchInterval: 30000, // 30 second refresh
    });

    const kpis = [
        { icon: Users, label: 'Today Patients', value: stats?.kpis?.todayPatients || 0, color: 'primary' },
        { icon: Calendar, label: 'Active Appointments', value: stats?.kpis?.activeAppointments || 0, color: 'secondary' },
        { icon: CreditCard, label: 'Today Revenue', value: `₹${stats?.kpis?.todayRevenue?.toLocaleString() || 0}`, color: 'success' },
        { icon: TestTube, label: 'Pending Lab Tests', value: stats?.kpis?.pendingLabTests || 0, color: 'warning' },
    ];

    if (isLoading) {
        return (
            <div className="loading-container">
                <div className="loading-spinner"></div>
                <p>Loading dashboard...</p>
            </div>
        );
    }

    return (
        <div className="dashboard-page">
            <div className="dash-header">
                <h1>Admin Dashboard</h1>
                <p>Welcome back! Here's what's happening today.</p>
            </div>

            {/* KPI Cards */}
            <div className="kpi-grid">
                {kpis.map((kpi, index) => (
                    <div key={index} className={`kpi-card kpi-${kpi.color}`}>
                        <div className="kpi-icon">
                            <kpi.icon size={24} />
                        </div>
                        <div className="kpi-content">
                            <span className="kpi-value">{kpi.value}</span>
                            <span className="kpi-label">{kpi.label}</span>
                        </div>
                    </div>
                ))}
            </div>

            {/* Charts */}
            <div className="charts-grid">
                <div className="card">
                    <div className="card-header">
                        <h3 className="card-title">Appointments (30 Days)</h3>
                    </div>
                    <div className="card-body chart-container">
                        <ResponsiveContainer width="100%" height={300}>
                            <LineChart data={stats?.trends?.appointments || []}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                                <XAxis dataKey="date" tickFormatter={(value) => new Date(value).getDate()} />
                                <YAxis />
                                <Tooltip />
                                <Line type="monotone" dataKey="count" stroke="#2563eb" strokeWidth={2} />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                <div className="card">
                    <div className="card-header">
                        <h3 className="card-title">Revenue (30 Days)</h3>
                    </div>
                    <div className="card-body chart-container">
                        <ResponsiveContainer width="100%" height={300}>
                            <LineChart data={stats?.trends?.revenue || []}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                                <XAxis dataKey="date" tickFormatter={(value) => new Date(value).getDate()} />
                                <YAxis />
                                <Tooltip formatter={(value) => `₹${value}`} />
                                <Line type="monotone" dataKey="total" stroke="#059669" strokeWidth={2} />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default AdminDashboard;
