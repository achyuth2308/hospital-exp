import { Outlet, Link, useLocation } from 'react-router-dom';
import { useState } from 'react';
import useAuthStore from '../../store/authStore';
import {
    LayoutDashboard, Users, Building2, FileBarChart, ClipboardList,
    Calendar, Stethoscope, FileText, TestTube, CreditCard,
    Bell, LogOut, Menu, X, ChevronDown
} from 'lucide-react';
import './DashboardLayout.css';

const menuConfig = {
    admin: {
        title: 'Admin Portal',
        items: [
            { path: '/admin/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
            { path: '/admin/users', icon: Users, label: 'Users' },
            { path: '/admin/departments', icon: Building2, label: 'Departments' },
            { path: '/admin/reports', icon: FileBarChart, label: 'Reports' },
            { path: '/admin/audit', icon: ClipboardList, label: 'Audit Logs' },
        ],
    },
    doctor: {
        title: 'Doctor Portal',
        items: [
            { path: '/doctor/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
            { path: '/doctor/appointments', icon: Calendar, label: 'Appointments' },
            { path: '/doctor/patients', icon: Users, label: 'Patient History' },
            { path: '/doctor/prescriptions', icon: FileText, label: 'Prescriptions' },
        ],
    },
    receptionist: {
        title: 'Reception Portal',
        items: [
            { path: '/receptionist/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
            { path: '/receptionist/patients', icon: Users, label: 'Patients' },
            { path: '/receptionist/appointments', icon: Calendar, label: 'Appointments' },
            { path: '/receptionist/billing', icon: CreditCard, label: 'Billing' },
        ],
    },
    lab_technician: {
        title: 'Lab Portal',
        items: [
            { path: '/lab/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
            { path: '/lab/pending', icon: TestTube, label: 'Pending Tests' },
            { path: '/lab/upload', icon: FileText, label: 'Upload Results' },
        ],
    },
};

function DashboardLayout() {
    const [sidebarOpen, setSidebarOpen] = useState(true);
    const { user, logout } = useAuthStore();
    const location = useLocation();

    const menu = menuConfig[user?.role] || menuConfig.admin;

    const isActive = (path) => location.pathname === path;

    return (
        <div className="dashboard-layout">
            {/* Sidebar */}
            <aside className={`sidebar ${sidebarOpen ? 'open' : 'closed'}`}>
                <div className="sidebar-header">
                    <Link to="/" className="sidebar-logo">
                        <span className="logo-icon">🏥</span>
                        {sidebarOpen && <span className="logo-text">Smart Hospital</span>}
                    </Link>
                    <button className="sidebar-toggle" onClick={() => setSidebarOpen(!sidebarOpen)}>
                        {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
                    </button>
                </div>

                {sidebarOpen && (
                    <div className="sidebar-title">{menu.title}</div>
                )}

                <nav className="sidebar-nav">
                    {menu.items.map((item) => (
                        <Link
                            key={item.path}
                            to={item.path}
                            className={`nav-item ${isActive(item.path) ? 'active' : ''}`}
                        >
                            <item.icon size={20} />
                            {sidebarOpen && <span>{item.label}</span>}
                        </Link>
                    ))}
                </nav>

                <div className="sidebar-footer">
                    <button className="nav-item logout-btn" onClick={logout}>
                        <LogOut size={20} />
                        {sidebarOpen && <span>Logout</span>}
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <div className="main-wrapper">
                {/* Header */}
                <header className="topbar">
                    <div className="topbar-left">
                        <button className="mobile-toggle" onClick={() => setSidebarOpen(!sidebarOpen)}>
                            <Menu size={20} />
                        </button>
                        <h1 className="page-title">{menu.title}</h1>
                    </div>
                    <div className="topbar-right">
                        <button className="topbar-btn">
                            <Bell size={20} />
                        </button>
                        <div className="user-menu">
                            <div className="user-avatar">
                                {user?.email?.charAt(0).toUpperCase()}
                            </div>
                            <div className="user-info">
                                <span className="user-name">{user?.email}</span>
                                <span className="user-role">{user?.role?.replace('_', ' ')}</span>
                            </div>
                            <ChevronDown size={16} />
                        </div>
                    </div>
                </header>

                {/* Page Content */}
                <main className="main-content">
                    <Outlet />
                </main>
            </div>
        </div>
    );
}

export default DashboardLayout;
