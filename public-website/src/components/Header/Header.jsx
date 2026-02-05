import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Menu, X, Phone, User, LogOut, Calendar } from 'lucide-react';
import useAuthStore from '../../store/authStore';
import './Header.css';

function Header() {
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const { isAuthenticated, user, logout } = useAuthStore();
    const navigate = useNavigate();

    const handleLogout = async () => {
        await logout();
        navigate('/');
    };

    const navigation = [
        { name: 'Home', href: '/' },
        { name: 'About', href: '/about' },
        { name: 'Departments', href: '/departments' },
        { name: 'Doctors', href: '/doctors' },
        { name: 'Contact', href: '/contact' },
    ];

    return (
        <header className="header">
            {/* Top Bar */}
            <div className="header-topbar">
                <div className="container header-topbar-content">
                    <div className="header-topbar-left">
                        <Phone size={14} />
                        <span>Emergency: +91-22-12345678</span>
                    </div>
                    <div className="header-topbar-right">
                        {isAuthenticated ? (
                            <span>Welcome, {user?.profile?.first_name || 'Patient'}</span>
                        ) : (
                            <Link to="/login">Patient Portal Login</Link>
                        )}
                    </div>
                </div>
            </div>

            {/* Main Header */}
            <nav className="header-main">
                <div className="container header-main-content">
                    {/* Logo */}
                    <Link to="/" className="header-logo">
                        <div className="header-logo-icon">🏥</div>
                        <div className="header-logo-text">
                            <span className="header-logo-name">Smart Hospital</span>
                            <span className="header-logo-tagline">Quality Healthcare</span>
                        </div>
                    </Link>

                    {/* Desktop Navigation */}
                    <div className="header-nav">
                        {navigation.map((item) => (
                            <Link key={item.name} to={item.href} className="header-nav-link">
                                {item.name}
                            </Link>
                        ))}
                    </div>

                    {/* Actions */}
                    <div className="header-actions">
                        {isAuthenticated ? (
                            <>
                                <Link to="/patient/dashboard" className="btn btn-secondary btn-sm">
                                    <User size={16} />
                                    Dashboard
                                </Link>
                                <button onClick={handleLogout} className="btn btn-secondary btn-sm">
                                    <LogOut size={16} />
                                </button>
                            </>
                        ) : (
                            <>
                                <Link to="/login" className="btn btn-secondary btn-sm">
                                    Login
                                </Link>
                                <Link to="/book-appointment" className="btn btn-primary btn-sm">
                                    <Calendar size={16} />
                                    Book Appointment
                                </Link>
                            </>
                        )}
                    </div>

                    {/* Mobile Menu Toggle */}
                    <button
                        className="header-mobile-toggle"
                        onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                    >
                        {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
                    </button>
                </div>
            </nav>

            {/* Mobile Menu */}
            {mobileMenuOpen && (
                <div className="header-mobile-menu">
                    <div className="container">
                        {navigation.map((item) => (
                            <Link
                                key={item.name}
                                to={item.href}
                                className="header-mobile-link"
                                onClick={() => setMobileMenuOpen(false)}
                            >
                                {item.name}
                            </Link>
                        ))}
                        <div className="header-mobile-actions">
                            {isAuthenticated ? (
                                <>
                                    <Link to="/patient/dashboard" className="btn btn-primary">
                                        Patient Dashboard
                                    </Link>
                                    <button onClick={handleLogout} className="btn btn-secondary">
                                        Logout
                                    </button>
                                </>
                            ) : (
                                <>
                                    <Link to="/login" className="btn btn-secondary">
                                        Login
                                    </Link>
                                    <Link to="/book-appointment" className="btn btn-primary">
                                        Book Appointment
                                    </Link>
                                </>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </header>
    );
}

export default Header;
