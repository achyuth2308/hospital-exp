import { Link } from 'react-router-dom';
import { Award, Users, Heart, Shield, Check } from 'lucide-react';
import './AboutPage.css';

function AboutPage() {
    const values = [
        { icon: Heart, title: 'Compassion', desc: 'Treating every patient with empathy and kindness' },
        { icon: Award, title: 'Excellence', desc: 'Striving for the highest standards in healthcare' },
        { icon: Shield, title: 'Integrity', desc: 'Maintaining trust through ethical practices' },
        { icon: Users, title: 'Teamwork', desc: 'Collaborating for the best patient outcomes' },
    ];

    return (
        <div className="about-page">
            {/* Page Header */}
            <section className="page-header">
                <div className="container">
                    <h1>About Smart Hospital</h1>
                    <p>Your trusted partner in healthcare since 2009</p>
                </div>
            </section>

            {/* Story Section */}
            <section className="about-story section">
                <div className="container story-content">
                    <div className="story-text">
                        <h2>Our Story</h2>
                        <p>
                            Founded in 2009, Smart Hospital began with a vision to provide world-class
                            healthcare accessible to everyone. What started as a small clinic has grown
                            into a multi-specialty hospital serving thousands of patients annually.
                        </p>
                        <p>
                            Our commitment to innovation and patient care has made us a leader in the
                            healthcare industry. We continuously invest in the latest medical technologies
                            and train our staff to deliver exceptional care.
                        </p>
                    </div>
                    <div className="story-image">
                        <div className="story-image-placeholder">
                            <span>Hospital Building</span>
                        </div>
                    </div>
                </div>
            </section>

            {/* Mission & Vision */}
            <section className="mission-section section">
                <div className="container">
                    <div className="mission-grid">
                        <div className="mission-card">
                            <h3>Our Mission</h3>
                            <p>
                                To provide compassionate, patient-centered healthcare of the highest quality
                                while advancing medical knowledge and improving community health.
                            </p>
                        </div>
                        <div className="mission-card">
                            <h3>Our Vision</h3>
                            <p>
                                To be the most trusted healthcare provider, recognized for clinical excellence,
                                innovation, and commitment to patient well-being.
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Values */}
            <section className="values-section section">
                <div className="container">
                    <h2 className="section-title">Our Core Values</h2>
                    <p className="section-subtitle">
                        The principles that guide everything we do
                    </p>
                    <div className="values-grid">
                        {values.map((value, index) => (
                            <div key={index} className="value-card">
                                <div className="value-icon">
                                    <value.icon size={32} />
                                </div>
                                <h3>{value.title}</h3>
                                <p>{value.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Achievements */}
            <section className="achievements-section section">
                <div className="container">
                    <h2 className="section-title">Why Choose Us</h2>
                    <div className="achievements-list">
                        <div className="achievement-item">
                            <Check size={24} />
                            <span>NABH Accredited Hospital</span>
                        </div>
                        <div className="achievement-item">
                            <Check size={24} />
                            <span>50+ Board-Certified Specialists</span>
                        </div>
                        <div className="achievement-item">
                            <Check size={24} />
                            <span>State-of-the-art Diagnostic Facilities</span>
                        </div>
                        <div className="achievement-item">
                            <Check size={24} />
                            <span>24/7 Emergency & Trauma Care</span>
                        </div>
                        <div className="achievement-item">
                            <Check size={24} />
                            <span>Patient-Focused Care Approach</span>
                        </div>
                        <div className="achievement-item">
                            <Check size={24} />
                            <span>Affordable Treatment Options</span>
                        </div>
                    </div>
                </div>
            </section>

            {/* CTA */}
            <section className="about-cta section">
                <div className="container cta-content">
                    <h2>Experience the Smart Hospital Difference</h2>
                    <p>Book an appointment with our specialists today</p>
                    <Link to="/book-appointment" className="btn btn-primary btn-lg">
                        Book Appointment
                    </Link>
                </div>
            </section>
        </div>
    );
}

export default AboutPage;
