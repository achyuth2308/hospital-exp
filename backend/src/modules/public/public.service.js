const db = require('../../config/database');

class PublicService {
    /**
     * Get all active departments
     */
    async getDepartments() {
        return db.query(
            'SELECT id, name, description FROM departments WHERE is_active = TRUE ORDER BY name'
        );
    }

    /**
     * Get all available doctors
     */
    async getDoctors(departmentId = null) {
        let sql = `
      SELECT d.id, d.first_name, d.last_name, d.specialization, d.qualification,
             d.experience_years, d.consultation_fee, d.bio, d.profile_image,
             dep.name as department
      FROM doctors d
      JOIN departments dep ON d.department_id = dep.id
      WHERE d.is_available = TRUE
    `;
        const params = [];

        if (departmentId) {
            sql += ' AND d.department_id = ?';
            params.push(departmentId);
        }

        sql += ' ORDER BY dep.name, d.first_name';

        return db.query(sql, params);
    }

    /**
     * Get doctor profile
     */
    async getDoctorProfile(doctorId) {
        const doctor = await db.queryOne(
            `SELECT d.id, d.first_name, d.last_name, d.specialization, d.qualification,
              d.experience_years, d.consultation_fee, d.bio, d.profile_image,
              dep.name as department
       FROM doctors d
       JOIN departments dep ON d.department_id = dep.id
       WHERE d.id = ? AND d.is_available = TRUE`,
            [doctorId]
        );

        if (!doctor) {
            return null;
        }

        // Get schedules
        const schedules = await db.query(
            'SELECT day_of_week, start_time, end_time FROM doctor_schedules WHERE doctor_id = ? AND is_active = TRUE',
            [doctorId]
        );

        doctor.schedules = schedules;

        return doctor;
    }

    /**
     * Get available slots for a doctor on a specific date
     */
    async getDoctorSlots(doctorId, date) {
        const dayOfWeek = new Date(date).toLocaleDateString('en-US', { weekday: 'long' }).toLowerCase();

        const schedule = await db.queryOne(
            'SELECT * FROM doctor_schedules WHERE doctor_id = ? AND day_of_week = ? AND is_active = TRUE',
            [doctorId, dayOfWeek]
        );

        if (!schedule) {
            return { available: false, slots: [], message: 'Doctor not available on this day' };
        }

        // Get already booked slots
        const booked = await db.query(
            "SELECT appointment_time FROM appointments WHERE doctor_id = ? AND appointment_date = ? AND status NOT IN ('cancelled')",
            [doctorId, date]
        );

        const bookedTimes = booked.map((b) => b.appointment_time);

        // Generate available slots
        const slots = [];
        let currentTime = new Date(`2000-01-01 ${schedule.start_time}`);
        const endTime = new Date(`2000-01-01 ${schedule.end_time}`);

        while (currentTime < endTime) {
            const timeStr = currentTime.toTimeString().slice(0, 5);
            const isBooked = bookedTimes.includes(timeStr + ':00');

            slots.push({
                time: timeStr,
                available: !isBooked,
            });

            currentTime.setMinutes(currentTime.getMinutes() + schedule.slot_duration_minutes);
        }

        return { available: true, slots, date };
    }

    /**
     * Get hospital information
     */
    async getHospitalInfo() {
        const configs = await db.query(
            "SELECT config_key, config_value FROM system_config WHERE config_key IN ('hospital_name', 'hospital_address', 'hospital_phone', 'hospital_email', 'hospital_hours')"
        );

        return configs.reduce(
            (acc, c) => {
                acc[c.config_key.replace('hospital_', '')] = c.config_value;
                return acc;
            },
            {
                name: 'Smart Hospital',
                address: '123 Medical Lane, Health City',
                phone: '+1-234-567-8900',
                email: 'info@smarthospital.com',
                hours: 'Mon-Sat: 8AM - 8PM',
            }
        );
    }
}

module.exports = new PublicService();
