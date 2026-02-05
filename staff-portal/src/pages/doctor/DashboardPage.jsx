import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { Calendar, Clock, Users, FileText, Play, Check } from 'lucide-react';
import { dashboardAPI, doctorAPI } from '../../services/api';
import { format } from 'date-fns';
import '../admin/DashboardPage.css';
import './DashboardPage.css';

function DoctorDashboard() {
    const { data: stats } = useQuery({
        queryKey: ['doctor-stats'],
        queryFn: () => dashboardAPI.getDoctorStats(),
        select: (res) => res.data.data,
        refetchInterval: 30000,
    });

    const { data: todayAppointments } = useQuery({
        queryKey: ['today-appointments'],
        queryFn: () => doctorAPI.getTodayAppointments(),
        select: (res) => res.data.data,
        refetchInterval: 30000,
    });

    const kpis = [
        { icon: Calendar, label: 'Today Appointments', value: stats?.kpis?.todayAppointments || 0, color: 'primary' },
        { icon: Clock, label: 'Pending', value: stats?.kpis?.pending || 0, color: 'warning' },
        { icon: Play, label: 'In Progress', value: stats?.kpis?.inProgress || 0, color: 'secondary' },
        { icon: Check, label: 'Completed', value: stats?.kpis?.completed || 0, color: 'success' },
    ];

    const getStatusBadge = (status) => {
        const badges = {
            scheduled: 'badge-info',
            checked_in: 'badge-warning',
            in_progress: 'badge-primary',
            completed: 'badge-success',
        };
        return badges[status] || 'badge-info';
    };

    return (
        <div className="dashboard-page">
            <div className="dash-header">
                <h1>Doctor Dashboard</h1>
                <p>Manage your appointments and patient consultations</p>
            </div>

            {/* KPIs */}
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

            {/* Today's Queue */}
            <div className="card" style={{ marginTop: 'var(--spacing-6)' }}>
                <div className="card-header">
                    <h3 className="card-title">Today's Appointments</h3>
                    <Link to="/doctor/appointments" className="btn btn-secondary btn-sm">View All</Link>
                </div>
                <div className="card-body">
                    <table className="table">
                        <thead>
                            <tr>
                                <th>Token</th>
                                <th>Patient</th>
                                <th>Time</th>
                                <th>Status</th>
                                <th>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {todayAppointments?.slice(0, 10).map((apt) => (
                                <tr key={apt.id}>
                                    <td><strong>{apt.token_number || '-'}</strong></td>
                                    <td>{apt.patient_name}</td>
                                    <td>{format(new Date(`2024-01-01 ${apt.start_time}`), 'hh:mm a')}</td>
                                    <td><span className={`badge ${getStatusBadge(apt.status)}`}>{apt.status}</span></td>
                                    <td>
                                        {apt.status === 'checked_in' && (
                                            <button className="btn btn-primary btn-sm">Start</button>
                                        )}
                                        {apt.status === 'in_progress' && (
                                            <button className="btn btn-success btn-sm">Complete</button>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}

export default DoctorDashboard;
