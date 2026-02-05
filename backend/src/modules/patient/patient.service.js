const db = require('../../config/database');
const { ApiError, generateCode, formatDate } = require('../../utils');

class PatientService {
    /**
     * Get patient ID from user ID
     */
    async getPatientId(userId) {
        const patient = await db.queryOne('SELECT id FROM patients WHERE user_id = ?', [userId]);
        if (!patient) {
            throw ApiError.notFound('Patient profile not found');
        }
        return patient.id;
    }

    /**
     * Get patient profile
     */
    async getProfile(userId) {
        const patient = await db.queryOne(
            'SELECT * FROM patients WHERE user_id = ?',
            [userId]
        );
        if (!patient) {
            throw ApiError.notFound('Patient profile not found');
        }
        delete patient.deleted_at;
        return patient;
    }

    /**
     * Update patient profile
     */
    async updateProfile(userId, data) {
        const { phone, email, address, emergencyContactName, emergencyContactPhone } = data;

        await db.query(
            `UPDATE patients SET phone = COALESCE(?, phone), email = COALESCE(?, email), 
       address = COALESCE(?, address), emergency_contact_name = COALESCE(?, emergency_contact_name),
       emergency_contact_phone = COALESCE(?, emergency_contact_phone), updated_at = NOW()
       WHERE user_id = ?`,
            [phone, email, address, emergencyContactName, emergencyContactPhone, userId]
        );

        return { updated: true };
    }

    /**
     * Book appointment
     */
    async bookAppointment(data, patientId) {
        const { doctorId, date, time, symptoms } = data;

        // Check slot availability
        const existing = await db.queryOne(
            "SELECT id FROM appointments WHERE doctor_id = ? AND appointment_date = ? AND appointment_time = ? AND status NOT IN ('cancelled')",
            [doctorId, date, time]
        );

        if (existing) {
            throw ApiError.conflict('This slot is already booked');
        }

        const appointmentCode = generateCode.appointment();

        const result = await db.query(
            `INSERT INTO appointments (appointment_code, patient_id, doctor_id, appointment_date, appointment_time, symptoms, type, status, created_at)
       VALUES (?, ?, ?, ?, ?, ?, 'new', 'booked', NOW())`,
            [appointmentCode, patientId, doctorId, date, time, symptoms]
        );

        return { appointmentId: result.insertId, appointmentCode };
    }

    /**
     * Get patient's appointments
     */
    async getAppointments(patientId, status = null) {
        let sql = `
      SELECT a.*, d.first_name as doctor_first_name, d.last_name as doctor_last_name,
             d.specialization, dep.name as department
      FROM appointments a
      JOIN doctors d ON a.doctor_id = d.id
      JOIN departments dep ON d.department_id = dep.id
      WHERE a.patient_id = ?
    `;
        const params = [patientId];

        if (status) {
            sql += ' AND a.status = ?';
            params.push(status);
        }

        sql += ' ORDER BY a.appointment_date DESC, a.appointment_time DESC';

        return db.query(sql, params);
    }

    /**
     * Get single appointment
     */
    async getAppointment(appointmentId, patientId) {
        const appointment = await db.queryOne(
            `SELECT a.*, d.first_name as doctor_first_name, d.last_name as doctor_last_name,
              d.specialization, dep.name as department
       FROM appointments a
       JOIN doctors d ON a.doctor_id = d.id
       JOIN departments dep ON d.department_id = dep.id
       WHERE a.id = ? AND a.patient_id = ?`,
            [appointmentId, patientId]
        );

        if (!appointment) {
            throw ApiError.notFound('Appointment not found');
        }

        return appointment;
    }

    /**
     * Cancel appointment
     */
    async cancelAppointment(appointmentId, patientId) {
        const appointment = await db.queryOne(
            "SELECT * FROM appointments WHERE id = ? AND patient_id = ? AND status = 'booked'",
            [appointmentId, patientId]
        );

        if (!appointment) {
            throw ApiError.badRequest('Appointment not found or cannot be cancelled');
        }

        await db.query(
            "UPDATE appointments SET status = 'cancelled', updated_at = NOW() WHERE id = ?",
            [appointmentId]
        );

        return { appointmentId, status: 'cancelled' };
    }

    /**
     * Get consultations history
     */
    async getConsultations(patientId) {
        return db.query(
            `SELECT c.*, d.first_name as doctor_first_name, d.last_name as doctor_last_name.
              d.specialization, a.appointment_date
       FROM consultations c
       JOIN doctors d ON c.doctor_id = d.id
       JOIN appointments a ON c.appointment_id = a.id
       WHERE c.patient_id = ?
       ORDER BY c.created_at DESC`,
            [patientId]
        );
    }

    /**
     * Get prescriptions history
     */
    async getPrescriptions(patientId) {
        return db.query(
            `SELECT p.*, d.first_name as doctor_first_name, d.last_name as doctor_last_name
       FROM prescriptions p
       JOIN doctors d ON p.doctor_id = d.id
       WHERE p.patient_id = ?
       ORDER BY p.created_at DESC`,
            [patientId]
        );
    }

    /**
     * Get prescription detail with items
     */
    async getPrescriptionDetail(prescriptionId, patientId) {
        const prescription = await db.queryOne(
            `SELECT p.*, d.first_name as doctor_first_name, d.last_name as doctor_last_name
       FROM prescriptions p
       JOIN doctors d ON p.doctor_id = d.id
       WHERE p.id = ? AND p.patient_id = ?`,
            [prescriptionId, patientId]
        );

        if (!prescription) {
            throw ApiError.notFound('Prescription not found');
        }

        const items = await db.query('SELECT * FROM prescription_items WHERE prescription_id = ?', [prescriptionId]);
        prescription.items = items;

        return prescription;
    }

    /**
     * Get lab results
     */
    async getLabResults(patientId) {
        return db.query(
            `SELECT lo.*, loi.result_value, loi.result_notes, loi.result_file_path, loi.completed_at,
              ltc.test_name, ltc.test_code
       FROM lab_orders lo
       JOIN lab_order_items loi ON lo.id = loi.lab_order_id
       JOIN lab_test_catalog ltc ON loi.test_id = ltc.id
       WHERE lo.patient_id = ? AND loi.status = 'completed'
       ORDER BY loi.completed_at DESC`,
            [patientId]
        );
    }

    /**
     * Get bills/invoices
     */
    async getBills(patientId) {
        return db.query(
            `SELECT * FROM invoices WHERE patient_id = ? ORDER BY created_at DESC`,
            [patientId]
        );
    }

    /**
     * Get bill detail
     */
    async getBillDetail(invoiceId, patientId) {
        const invoice = await db.queryOne(
            'SELECT * FROM invoices WHERE id = ? AND patient_id = ?',
            [invoiceId, patientId]
        );

        if (!invoice) {
            throw ApiError.notFound('Invoice not found');
        }

        const items = await db.query('SELECT * FROM invoice_items WHERE invoice_id = ?', [invoiceId]);
        const payments = await db.query('SELECT * FROM payments WHERE invoice_id = ?', [invoiceId]);

        invoice.items = items;
        invoice.payments = payments;

        return invoice;
    }
}

module.exports = new PatientService();
