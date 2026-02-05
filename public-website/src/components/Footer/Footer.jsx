import { Link } from 'react-router-dom';
import { Phone, Mail, MapPin, Clock, Facebook, Twitter, Linkedin, Instagram } from 'lucide-react';
import './Footer.css';

function Footer() {
    const currentYear = new Date().getFullYear();

    return (
        <footer className="footer">
            <div className="container">
                <div className="footer-grid">
                    {/* About */}
                    <div className="footer-section">
                        <div className="footer-logo">
                            <span className="footer-logo-icon">🏥</span>
                            <span className="footer-logo-text">Smart Hospital</span>
                        </div>
                        <p className="footer-about">
                            Providing quality healthcare services with compassion and excellence.
                            Your health is our priority.
                        </p>
                        <div className="footer-social">
                            <a href="#" aria-label="Facebook"><Facebook size={20} /></a>
                            <a href="#" aria-label="Twitter"><Twitter size={20} /></a>
                            <a href="#" aria-label="LinkedIn"><Linkedin size={20} /></a>
                            <a href="#" aria-label="Instagram"><Instagram size={20} /></a>
                        </div>
                    </div>

                    {/* Quick Links */}
                    <div className="footer-section">
                        <h4 className="footer-title">Quick Links</h4>
                        <ul className="footer-links">
                            <li><Link to="/">Home</Link></li>
                            <li><Link to="/about">About Us</Link></li>
                            <li><Link to="/departments">Departments</Link></li>
                            <li><Link to="/doctors">Our Doctors</Link></li>
                            <li><Link to="/book-appointment">Book Appointment</Link></li>
                            <li><Link to="/contact">Contact Us</Link></li>
                        </ul>
                    </div>

                    {/* Services */}
                    <div className="footer-section">
                        <h4 className="footer-title">Our Services</h4>
                        <ul className="footer-links">
                            <li><Link to="/departments">General Medicine</Link></li>
                            <li><Link to="/departments">Cardiology</Link></li>
                            <li><Link to="/departments">Orthopedics</Link></li>
                            <li><Link to="/departments">Pediatrics</Link></li>
                            <li><Link to="/departments">Diagnostics</Link></li>
                            <li><Link to="/departments">Emergency Care</Link></li>
                        </ul>
                    </div>

                    {/* Contact */}
                    <div className="footer-section">
                        <h4 className="footer-title">Contact Info</h4>
                        <ul className="footer-contact">
                            <li>
                                <MapPin size={18} />
                                <span>123 Medical Lane, Health City - 400001</span>
                            </li>
                            <li>
                                <Phone size={18} />
                                <span>+91-22-12345678</span>
                            </li>
                            <li>
                                <Mail size={18} />
                                <span>info@smarthospital.com</span>
                            </li>
                            <li>
                                <Clock size={18} />
                                <span>Mon-Sat: 8:00 AM - 8:00 PM</span>
                            </li>
                        </ul>
                    </div>
                </div>

                {/* Bottom Bar */}
                <div className="footer-bottom">
                    <p>&copy; {currentYear} Smart Hospital. All rights reserved.</p>
                    <div className="footer-bottom-links">
                        <Link to="/privacy">Privacy Policy</Link>
                        <Link to="/terms">Terms of Service</Link>
                    </div>
                </div>
            </div>
        </footer>
    );
}

export default Footer;
