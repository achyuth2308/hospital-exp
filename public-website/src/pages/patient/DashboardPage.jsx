import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { Calendar, FileText, TestTube, CreditCard } from 'lucide-react';
import { dashboardAPI, patientAPI } from '../../services/api';
import './DashboardPage.css';

function PatientDashboard() {
    const { data: stats } = useQuery({
        queryKey: ['patient-stats'],
        queryFn: () => dashboardAPI.getPatientStats(),
        select: (res) => res.data.data,
    });

    const { data: profile } = useQuery({
        queryKey: ['patient-profile'],
        queryFn: () => patientAPI.getProfile(),
        select: (res) => res.data.data,
    });

    const kpis = [
        { icon: Calendar, label: 'Upcoming Appointments', value: stats?.kpis?.upcomingAppointments || 0, color: 'primary' },
        { icon: FileText, label: 'Past Visits', value: stats?.kpis?.pastVisits || 0, color: 'secondary' },
        { icon: TestTube, label: 'Pending Reports', value: stats?.kpis?.pendingReports || 0, color: 'warning' },
        { icon: CreditCard, label: 'Outstanding Bills', value: `₹${stats?.kpis?.outstandingBills || 0}`, color: 'accent' },
    ];

    return (
        <div className="patient-dashboard">
            <div className="container">
                {/* Welcome Header */}
                <div className="dashboard-header">
                    <h1>Welcome, {profile?.first_name || 'Patient'}</h1>
                    <p>Manage your health records and appointments</p>
                </div>

                {/* KPI Cards */}
                <div className="kpi-grid">
                    {kpis.map((kpi, index) => (
                        <div key={index} className={`kpi-card kpi-${kpi.color}`}>
                            <div className="kpi-icon">
                                <kpi.icon size={28} />
                            </div>
                            <div className="kpi-content">
                                <span className="kpi-value">{kpi.value}</span>
                                <span className="kpi-label">{kpi.label}</span>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Quick Actions */}
                <div className="quick-actions">
                    <h2>Quick Actions</h2>
                    <div className="actions-grid">
                        <Link to="/book-appointment" className="action-card">
                            <Calendar size={24} />
                            <span>Book Appointment</span>
                        </Link>
                        <Link to="/patient/appointments" className="action-card">
                            <FileText size={24} />
                            <span>View Appointments</span>
                        </Link>
                        <Link to="/patient/history" className="action-card">
                            <TestTube size={24} />
                            <span>Medical History</span>
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default PatientDashboard;
