import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { TestTube, Clock, CheckCircle, AlertCircle, Play, Upload } from 'lucide-react';
import { dashboardAPI, labAPI } from '../../services/api';
import { formatDistanceToNow } from 'date-fns';
import '../admin/DashboardPage.css';

function LabDashboard() {
    const { data: stats } = useQuery({
        queryKey: ['lab-stats'],
        queryFn: () => dashboardAPI.getLabStats(),
        select: (res) => res.data.data,
        refetchInterval: 30000,
    });

    const { data: pendingTests } = useQuery({
        queryKey: ['pending-tests'],
        queryFn: () => labAPI.getPendingTests(),
        select: (res) => res.data.data,
        refetchInterval: 30000,
    });

    const kpis = [
        { icon: Clock, label: 'Pending', value: stats?.kpis?.pending || 0, color: 'warning' },
        { icon: Play, label: 'In Progress', value: stats?.kpis?.inProgress || 0, color: 'primary' },
        { icon: CheckCircle, label: 'Completed Today', value: stats?.kpis?.completedToday || 0, color: 'success' },
        { icon: AlertCircle, label: 'Urgent', value: stats?.kpis?.urgent || 0, color: 'error' },
    ];

    const getStatusBadge = (status) => {
        const badges = {
            pending: 'badge-warning',
            assigned: 'badge-info',
            processing: 'badge-primary',
            completed: 'badge-success',
        };
        return badges[status] || 'badge-info';
    };

    return (
        <div className="dashboard-page">
            <div className="dash-header">
                <h1>Lab Dashboard</h1>
                <p>Process tests and upload results</p>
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

            {/* Pending Tests */}
            <div className="card" style={{ marginTop: 'var(--spacing-6)' }}>
                <div className="card-header">
                    <h3 className="card-title">Pending Lab Tests</h3>
                    <Link to="/lab/pending" className="btn btn-secondary btn-sm">View All</Link>
                </div>
                <div className="card-body">
                    <table className="table">
                        <thead>
                            <tr>
                                <th>Test ID</th>
                                <th>Patient</th>
                                <th>Test Name</th>
                                <th>Ordered</th>
                                <th>Priority</th>
                                <th>Status</th>
                                <th>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {pendingTests?.slice(0, 10).map((test) => (
                                <tr key={test.id}>
                                    <td><code>LAB-{test.id}</code></td>
                                    <td>{test.patient_name}</td>
                                    <td>{test.test_name}</td>
                                    <td>{formatDistanceToNow(new Date(test.created_at), { addSuffix: true })}</td>
                                    <td>
                                        {test.is_urgent ? (
                                            <span className="badge badge-error">Urgent</span>
                                        ) : (
                                            <span className="badge badge-info">Normal</span>
                                        )}
                                    </td>
                                    <td><span className={`badge ${getStatusBadge(test.status)}`}>{test.status}</span></td>
                                    <td>
                                        {test.status === 'pending' && (
                                            <button className="btn btn-primary btn-sm">Assign</button>
                                        )}
                                        {test.status === 'processing' && (
                                            <Link to="/lab/upload" className="btn btn-success btn-sm">
                                                <Upload size={14} />
                                                Upload
                                            </Link>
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

export default LabDashboard;
