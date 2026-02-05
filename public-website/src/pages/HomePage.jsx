import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
    Calendar, Clock, Users, Award, Heart,
    Stethoscope, Brain, Bone, Baby, Activity,
    ChevronRight, Phone
} from 'lucide-react';
import { publicAPI } from '../services/api';
import './HomePage.css';

function HomePage() {
    const { data: departmentsData } = useQuery({
        queryKey: ['departments'],
        queryFn: () => publicAPI.getDepartments(),
        select: (res) => res.data.data.slice(0, 6),
    });

    const { data: doctorsData } = useQuery({
        queryKey: ['doctors'],
        queryFn: () => publicAPI.getDoctors(),
        select: (res) => res.data.data.slice(0, 4),
    });

    const features = [
        { icon: Calendar, title: 'Online Booking', desc: 'Book appointments anytime, anywhere' },
        { icon: Clock, title: '24/7 Emergency', desc: 'Round-the-clock emergency services' },
        { icon: Users, title: 'Expert Doctors', desc: 'Board-certified specialists' },
        { icon: Award, title: 'Quality Care', desc: 'NABH accredited hospital' },
    ];

    const stats = [
        { value: '50+', label: 'Specialists' },
        { value: '10K+', label: 'Patients Served' },
        { value: '25+', label: 'Departments' },
        { value: '15+', label: 'Years Experience' },
    ];

    const departmentIcons = {
        'General Medicine': Stethoscope,
        'Cardiology': Heart,
        'Orthopedics': Bone,
        'Pediatrics': Baby,
        'Neurology': Brain,
    };

    return (
        <div className="home-page">
            {/* Hero Section */}
            <section className="hero">
                <div className="container hero-content">
                    <div className="hero-text">
                        <span className="hero-badge">Your Health, Our Priority</span>
                        <h1 className="hero-title">
                            Advanced Healthcare for a <span className="text-gradient">Healthier Tomorrow</span>
                        </h1>
                        <p className="hero-subtitle">
                            Experience world-class medical care with compassionate doctors, modern facilities,
                            and personalized treatment plans designed just for you.
                        </p>
                        <div className="hero-actions">
                            <Link to="/book-appointment" className="btn btn-primary btn-lg">
                                <Calendar size={20} />
                                Book Appointment
                            </Link>
                            <Link to="/doctors" className="btn btn-secondary btn-lg">
                                Find a Doctor
                            </Link>
                        </div>
                        <div className="hero-emergency">
                            <Phone size={20} />
                            <span>Emergency Helpline: <strong>+91-22-12345678</strong></span>
                        </div>
                    </div>
                    <div className="hero-image">
                        <div className="hero-image-placeholder">
                            <div className="hero-image-badge">
                                <span className="hero-image-badge-number">24/7</span>
                                <span className="hero-image-badge-text">Emergency Care</span>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Features Section */}
            <section className="features section">
                <div className="container">
                    <div className="features-grid">
                        {features.map((feature, index) => (
                            <div key={index} className="feature-card">
                                <div className="feature-icon">
                                    <feature.icon size={28} />
                                </div>
                                <h3 className="feature-title">{feature.title}</h3>
                                <p className="feature-desc">{feature.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* About Section */}
            <section className="about-section section">
                <div className="container about-content">
                    <div className="about-text">
                        <span className="section-label">About Us</span>
                        <h2 className="section-title text-left">Why Choose Smart Hospital?</h2>
                        <p className="about-description">
                            With over 15 years of healthcare excellence, Smart Hospital combines cutting-edge
                            technology with compassionate care. Our team of experienced specialists is committed
                            to providing personalized treatment and achieving the best outcomes for every patient.
                        </p>
                        <ul className="about-list">
                            <li>✓ State-of-the-art diagnostic facilities</li>
                            <li>✓ Experienced and certified specialists</li>
                            <li>✓ Patient-centered care approach</li>
                            <li>✓ Affordable treatment options</li>
                        </ul>
                        <Link to="/about" className="btn btn-primary">
                            Learn More About Us <ChevronRight size={18} />
                        </Link>
                    </div>
                    <div className="about-stats">
                        {stats.map((stat, index) => (
                            <div key={index} className="stat-card">
                                <span className="stat-value">{stat.value}</span>
                                <span className="stat-label">{stat.label}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Departments Section */}
            <section className="departments-section section">
                <div className="container">
                    <span className="section-label text-center">Our Specialties</span>
                    <h2 className="section-title">Medical Departments</h2>
                    <p className="section-subtitle">
                        Comprehensive healthcare services across multiple specialties
                    </p>
                    <div className="departments-grid">
                        {departmentsData?.map((dept) => {
                            const IconComponent = departmentIcons[dept.name] || Activity;
                            return (
                                <Link key={dept.id} to={`/departments`} className="department-card">
                                    <div className="department-icon">
                                        <IconComponent size={32} />
                                    </div>
                                    <h3 className="department-name">{dept.name}</h3>
                                    <p className="department-desc">{dept.description}</p>
                                </Link>
                            );
                        })}
                    </div>
                    <div className="section-footer">
                        <Link to="/departments" className="btn btn-secondary">
                            View All Departments <ChevronRight size={18} />
                        </Link>
                    </div>
                </div>
            </section>

            {/* Doctors Section */}
            <section className="doctors-section section">
                <div className="container">
                    <span className="section-label text-center">Meet Our Team</span>
                    <h2 className="section-title">Expert Doctors</h2>
                    <p className="section-subtitle">
                        Highly qualified and experienced healthcare professionals
                    </p>
                    <div className="doctors-grid">
                        {doctorsData?.map((doctor) => (
                            <Link key={doctor.id} to={`/doctors/${doctor.id}`} className="doctor-card">
                                <div className="doctor-image">
                                    <div className="doctor-avatar">
                                        {doctor.first_name?.charAt(0)}{doctor.last_name?.charAt(0)}
                                    </div>
                                </div>
                                <div className="doctor-info">
                                    <h3 className="doctor-name">Dr. {doctor.first_name} {doctor.last_name}</h3>
                                    <p className="doctor-specialty">{doctor.specialization}</p>
                                    <p className="doctor-department">{doctor.department}</p>
                                </div>
                            </Link>
                        ))}
                    </div>
                    <div className="section-footer">
                        <Link to="/doctors" className="btn btn-secondary">
                            View All Doctors <ChevronRight size={18} />
                        </Link>
                    </div>
                </div>
            </section>

            {/* CTA Section */}
            <section className="cta-section">
                <div className="container cta-content">
                    <h2 className="cta-title">Ready to Book Your Appointment?</h2>
                    <p className="cta-text">
                        Schedule a consultation with our specialists today and take the first step
                        towards better health.
                    </p>
                    <div className="cta-actions">
                        <Link to="/book-appointment" className="btn btn-accent btn-lg">
                            Book Now
                        </Link>
                        <a href="tel:+912212345678" className="btn btn-secondary btn-lg">
                            <Phone size={20} />
                            Call Us
                        </a>
                    </div>
                </div>
            </section>
        </div>
    );
}

export default HomePage;
