const db = require('../../config/database');
const { ApiError, generateCode, formatDate } = require('../../utils');

class DoctorService {
    /**
     * Get doctor ID from user ID
     */
    async getDoctorId(userId) {
        const doctor = await db.queryOne('SELECT id FROM doctors WHERE user_id = ?', [userId]);
        if (!doctor) {
            throw ApiError.notFound('Doctor profile not found');
        }
        return doctor.id;
    }

    /**
     * Get today's appointments for doctor
     */
    async getTodayAppointments(doctorId) {
        const today = formatDate(new Date());
        return db.query(
            `SELECT a.*, p.first_name, p.last_name, p.patient_code, p.phone
       FROM appointments a
       JOIN patients p ON a.patient_id = p.id
       WHERE a.doctor_id = ? AND a.appointment_date = ?
       ORDER BY a.appointment_time ASC`,
            [doctorId, today]
        );
    }

    /**
     * Get upcoming appointments
     */
    async getUpcomingAppointments(doctorId, days = 7) {
        const today = formatDate(new Date());
        const endDate = new Date();
        endDate.setDate(endDate.getDate() + days);

        return db.query(
            `SELECT a.*, p.first_name, p.last_name, p.patient_code
       FROM appointments a
       JOIN patients p ON a.patient_id = p.id
       WHERE a.doctor_id = ? AND a.appointment_date BETWEEN ? AND ?
       ORDER BY a.appointment_date, a.appointment_time`,
            [doctorId, today, formatDate(endDate)]
        );
    }

    /**
     * Start consultation
     */
    async startConsultation(appointmentId, doctorId) {
        const appointment = await db.queryOne(
            "SELECT * FROM appointments WHERE id = ? AND doctor_id = ? AND status = 'checked_in'",
            [appointmentId, doctorId]
        );

        if (!appointment) {
            throw ApiError.badRequest('Appointment not found or not ready for consultation');
        }

        await db.query(
            "UPDATE appointments SET status = 'in_progress', consultation_started_at = NOW() WHERE id = ?",
            [appointmentId]
        );

        return { appointmentId, status: 'in_progress' };
    }

    /**
     * Complete consultation
     */
    async completeConsultation(appointmentId, doctorId) {
        const appointment = await db.queryOne(
            "SELECT * FROM appointments WHERE id = ? AND doctor_id = ? AND status = 'in_progress'",
            [appointmentId, doctorId]
        );

        if (!appointment) {
            throw ApiError.badRequest('Consultation not found or not in progress');
        }

        await db.query(
            "UPDATE appointments SET status = 'completed', consultation_ended_at = NOW() WHERE id = ?",
            [appointmentId]
        );

        return { appointmentId, status: 'completed' };
    }

    /**
     * Get complete patient history
     */
    async getPatientHistory(patientId) {
        const [patient, consultations, prescriptions, labResults] = await Promise.all([
            db.queryOne('SELECT * FROM patients WHERE id = ?', [patientId]),
            db.query(
                `SELECT c.*, d.first_name as doctor_first_name, d.last_name as doctor_last_name
         FROM consultations c
         JOIN doctors d ON c.doctor_id = d.id
         WHERE c.patient_id = ?
         ORDER BY c.created_at DESC`,
                [patientId]
            ),
            db.query(
                `SELECT p.*, d.first_name as doctor_first_name, d.last_name as doctor_last_name
         FROM prescriptions p
         JOIN doctors d ON p.doctor_id = d.id
         WHERE p.patient_id = ?
         ORDER BY p.created_at DESC`,
                [patientId]
            ),
            db.query(
                `SELECT lo.*, GROUP_CONCAT(loi.test_id) as test_ids
         FROM lab_orders lo
         LEFT JOIN lab_order_items loi ON lo.id = loi.lab_order_id
         WHERE lo.patient_id = ?
         GROUP BY lo.id
         ORDER BY lo.ordered_at DESC`,
                [patientId]
            ),
        ]);

        if (!patient) {
            throw ApiError.notFound('Patient not found');
        }

        return { patient, consultations, prescriptions, labResults };
    }

    /**
     * Create consultation record
     */
    async createConsultation(data, doctorId) {
        const { appointmentId, patientId, chiefComplaint, diagnosis, clinicalNotes, vitalSigns, followUpDate } = data;

        const result = await db.query(
            `INSERT INTO consultations (appointment_id, patient_id, doctor_id, chief_complaint, diagnosis, clinical_notes, vital_signs, follow_up_date, created_by, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())`,
            [appointmentId, patientId, doctorId, chiefComplaint, diagnosis, clinicalNotes, JSON.stringify(vitalSigns), followUpDate, doctorId]
        );

        return { consultationId: result.insertId };
    }

    /**
     * Create prescription
     */
    async createPrescription(data, doctorId) {
        const { consultationId, patientId, items, notes } = data;

        return db.transaction(async (connection) => {
            const prescriptionCode = generateCode.prescription();

            const [prescriptionResult] = await connection.execute(
                `INSERT INTO prescriptions (prescription_code, consultation_id, patient_id, doctor_id, notes, created_by, created_at)
         VALUES (?, ?, ?, ?, ?, ?, NOW())`,
                [prescriptionCode, consultationId, patientId, doctorId, notes, doctorId]
            );

            const prescriptionId = prescriptionResult.insertId;

            // Insert prescription items
            for (const item of items) {
                await connection.execute(
                    `INSERT INTO prescription_items (prescription_id, medicine_name, dosage, frequency, duration, instructions)
           VALUES (?, ?, ?, ?, ?, ?)`,
                    [prescriptionId, item.medicineName, item.dosage, item.frequency, item.duration, item.instructions]
                );
            }

            return { prescriptionId, prescriptionCode };
        });
    }

    /**
     * Order lab tests
     */
    async orderLabTests(data, doctorId) {
        const { consultationId, patientId, testIds, priority, notes } = data;

        return db.transaction(async (connection) => {
            const orderCode = generateCode.labOrder();

            const [orderResult] = await connection.execute(
                `INSERT INTO lab_orders (order_code, consultation_id, patient_id, ordered_by_doctor_id, priority, notes, created_by, ordered_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, NOW())`,
                [orderCode, consultationId, patientId, doctorId, priority || 'routine', notes, doctorId]
            );

            const labOrderId = orderResult.insertId;

            // Insert order items
            for (const testId of testIds) {
                await connection.execute(
                    `INSERT INTO lab_order_items (lab_order_id, test_id, status) VALUES (?, ?, 'pending')`,
                    [labOrderId, testId]
                );
            }

            return { labOrderId, orderCode };
        });
    }

    /**
     * Get patient lab results
     */
    async getPatientLabResults(patientId) {
        return db.query(
            `SELECT lo.*, loi.*, ltc.test_name, ltc.test_code
       FROM lab_orders lo
       JOIN lab_order_items loi ON lo.id = loi.lab_order_id
       JOIN lab_test_catalog ltc ON loi.test_id = ltc.id
       WHERE lo.patient_id = ?
       ORDER BY lo.ordered_at DESC`,
            [patientId]
        );
    }

    /**
     * Get doctor schedule
     */
    async getSchedule(doctorId) {
        return db.query(
            'SELECT * FROM doctor_schedules WHERE doctor_id = ? ORDER BY FIELD(day_of_week, "monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday")',
            [doctorId]
        );
    }

    /**
     * Update doctor schedule
     */
    async updateSchedule(doctorId, schedules) {
        // Delete existing and insert new
        await db.query('DELETE FROM doctor_schedules WHERE doctor_id = ?', [doctorId]);

        for (const schedule of schedules) {
            await db.query(
                `INSERT INTO doctor_schedules (doctor_id, day_of_week, start_time, end_time, slot_duration_minutes, max_patients, is_active)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
                [doctorId, schedule.dayOfWeek, schedule.startTime, schedule.endTime, schedule.slotDuration || 15, schedule.maxPatients || 20, schedule.isActive !== false]
            );
        }

        return { updated: true };
    }

    /**
     * Schedule follow-up
     */
    async scheduleFollowUp(data, doctorId) {
        const { patientId, date, time, notes } = data;

        const appointmentCode = generateCode.appointment();

        const result = await db.query(
            `INSERT INTO appointments (appointment_code, patient_id, doctor_id, appointment_date, appointment_time, type, notes, status, created_by, created_at)
       VALUES (?, ?, ?, ?, ?, 'follow_up', ?, 'booked', ?, NOW())`,
            [appointmentCode, patientId, doctorId, date, time, notes, doctorId]
        );

        return { appointmentId: result.insertId, appointmentCode };
    }
}

module.exports = new DoctorService();
