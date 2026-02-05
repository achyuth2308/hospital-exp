import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { Users, Calendar, CreditCard, Clock, UserPlus, CheckCircle } from 'lucide-react';
import { dashboardAPI, receptionistAPI } from '../../services/api';
import { format } from 'date-fns';
import '../admin/DashboardPage.css';

function ReceptionistDashboard() {
    const { data: stats } = useQuery({
        queryKey: ['receptionist-stats'],
        queryFn: () => dashboardAPI.getReceptionistStats(),
        select: (res) => res.data.data,
        refetchInterval: 30000,
    });

    const { data: todayAppointments } = useQuery({
        queryKey: ['reception-today-appointments'],
        queryFn: () => receptionistAPI.getTodayAppointments(),
        select: (res) => res.data.data,
        refetchInterval: 30000,
    });

    const kpis = [
        { icon: Users, label: 'Today Registrations', value: stats?.kpis?.todayRegistrations || 0, color: 'primary' },
        { icon: Calendar, label: 'Today Appointments', value: stats?.kpis?.todayAppointments || 0, color: 'secondary' },
        { icon: CheckCircle, label: 'Checked In', value: stats?.kpis?.checkedIn || 0, color: 'success' },
        { icon: CreditCard, label: 'Payments Collected', value: `₹${stats?.kpis?.paymentsCollected?.toLocaleString() || 0}`, color: 'warning' },
    ];

    const getStatusBadge = (status) => {
        const badges = {
            scheduled: 'badge-info',
            checked_in: 'badge-success',
            in_progress: 'badge-primary',
            completed: 'badge-success',
            cancelled: 'badge-error',
        };
        return badges[status] || 'badge-info';
    };

    return (
        <div className="dashboard-page">
            <div className="dash-header">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                        <h1>Reception Dashboard</h1>
                        <p>Manage patient registrations and appointments</p>
                    </div>
                    <div style={{ display: 'flex', gap: 'var(--spacing-3)' }}>
                        <Link to="/receptionist/patients" className="btn btn-primary">
                            <UserPlus size={18} />
                            Register Patient
                        </Link>
                        <Link to="/receptionist/appointments" className="btn btn-secondary">
                            <Calendar size={18} />
                            Book Appointment
                        </Link>
                    </div>
                </div>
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

            {/* Appointment Queue */}
            <div className="card" style={{ marginTop: 'var(--spacing-6)' }}>
                <div className="card-header">
                    <h3 className="card-title">Today's Appointment Queue</h3>
                </div>
                <div className="card-body">
                    <table className="table">
                        <thead>
                            <tr>
                                <th>Time</th>
                                <th>Patient</th>
                                <th>Doctor</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {todayAppointments?.slice(0, 10).map((apt) => (
                                <tr key={apt.id}>
                                    <td>{format(new Date(`2024-01-01 ${apt.start_time}`), 'hh:mm a')}</td>
                                    <td>{apt.patient_name}</td>
                                    <td>Dr. {apt.doctor_name}</td>
                                    <td><span className={`badge ${getStatusBadge(apt.status)}`}>{apt.status}</span></td>
                                    <td>
                                        {apt.status === 'scheduled' && (
                                            <button className="btn btn-success btn-sm">Check In</button>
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

export default ReceptionistDashboard;
