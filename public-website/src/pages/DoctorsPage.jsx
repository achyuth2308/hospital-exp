import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Search, Filter } from 'lucide-react';
import { publicAPI } from '../services/api';
import './DoctorsPage.css';

function DoctorsPage() {
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedDept, setSelectedDept] = useState('');

    const { data: departments } = useQuery({
        queryKey: ['departments'],
        queryFn: () => publicAPI.getDepartments(),
        select: (res) => res.data.data,
    });

    const { data: doctors, isLoading } = useQuery({
        queryKey: ['doctors', selectedDept],
        queryFn: () => publicAPI.getDoctors(selectedDept || undefined),
        select: (res) => res.data.data,
    });

    const filteredDoctors = doctors?.filter((doc) => {
        if (!searchQuery) return true;
        const query = searchQuery.toLowerCase();
        return (
            doc.first_name?.toLowerCase().includes(query) ||
            doc.last_name?.toLowerCase().includes(query) ||
            doc.specialization?.toLowerCase().includes(query)
        );
    });

    return (
        <div className="doctors-page">
            {/* Page Header */}
            <section className="page-header">
                <div className="container">
                    <h1>Our Doctors</h1>
                    <p>Find the right specialist for your healthcare needs</p>
                </div>
            </section>

            {/* Filters */}
            <section className="doctors-filters">
                <div className="container filters-content">
                    <div className="search-box">
                        <Search size={20} />
                        <input
                            type="text"
                            placeholder="Search by name or specialization..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="form-input"
                        />
                    </div>
                    <div className="filter-box">
                        <Filter size={20} />
                        <select
                            value={selectedDept}
                            onChange={(e) => setSelectedDept(e.target.value)}
                            className="form-input"
                        >
                            <option value="">All Departments</option>
                            {departments?.map((dept) => (
                                <option key={dept.id} value={dept.id}>
                                    {dept.name}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>
            </section>

            {/* Doctors Grid */}
            <section className="doctors-list section">
                <div className="container">
                    {isLoading ? (
                        <div className="loading-state">
                            <div className="loading-spinner"></div>
                            <p>Loading doctors...</p>
                        </div>
                    ) : filteredDoctors?.length === 0 ? (
                        <div className="empty-state">
                            <p>No doctors found matching your criteria.</p>
                        </div>
                    ) : (
                        <div className="doctors-grid">
                            {filteredDoctors?.map((doctor) => (
                                <Link key={doctor.id} to={`/doctors/${doctor.id}`} className="doctor-card">
                                    <div className="doctor-avatar">
                                        {doctor.first_name?.charAt(0)}{doctor.last_name?.charAt(0)}
                                    </div>
                                    <div className="doctor-info">
                                        <h3>Dr. {doctor.first_name} {doctor.last_name}</h3>
                                        <p className="doctor-specialty">{doctor.specialization}</p>
                                        <p className="doctor-department">{doctor.department}</p>
                                        <div className="doctor-meta">
                                            <span className="doctor-exp">{doctor.experience_years} yrs exp</span>
                                            <span className="doctor-fee">₹{doctor.consultation_fee}</span>
                                        </div>
                                    </div>
                                    <div className="doctor-actions">
                                        <span className="btn btn-primary btn-sm">Book Appointment</span>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    )}
                </div>
            </section>
        </div>
    );
}

export default DoctorsPage;
