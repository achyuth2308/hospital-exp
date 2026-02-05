const db = require('../../config/database');
const { ApiError, generateCode, formatDate } = require('../../utils');

class ReceptionistService {
    /**
     * Register walk-in patient
     */
    async registerPatient(data, createdBy) {
        const { firstName, lastName, dateOfBirth, gender, phone, email, bloodGroup, address, emergencyContactName, emergencyContactPhone } = data;

        // Check if patient with same phone exists
        const existing = await db.queryOne('SELECT id FROM patients WHERE phone = ?', [phone]);
        if (existing) {
            throw ApiError.conflict('Patient with this phone number already exists');
        }

        const patientCode = generateCode.patient();

        const result = await db.query(
            `INSERT INTO patients (patient_code, first_name, last_name, date_of_birth, gender, phone, email, blood_group, address, emergency_contact_name, emergency_contact_phone, created_by, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())`,
            [patientCode, firstName, lastName, dateOfBirth, gender, phone, email, bloodGroup, address, emergencyContactName, emergencyContactPhone, createdBy]
        );

        return { patientId: result.insertId, patientCode };
    }

    /**
     * Search patients
     */
    async searchPatients(query, limit = 20) {
        return db.query(
            `SELECT id, patient_code, first_name, last_name, phone, gender, date_of_birth
       FROM patients
       WHERE deleted_at IS NULL AND (
         patient_code LIKE ? OR
         first_name LIKE ? OR
         last_name LIKE ? OR
         phone LIKE ?
       )
       LIMIT ?`,
            [`%${query}%`, `%${query}%`, `%${query}%`, `%${query}%`, limit]
        );
    }

    /**
     * Get patient by ID
     */
    async getPatient(patientId) {
        const patient = await db.queryOne('SELECT * FROM patients WHERE id = ? AND deleted_at IS NULL', [patientId]);
        if (!patient) {
            throw ApiError.notFound('Patient not found');
        }
        return patient;
    }

    /**
     * List appointments with filters
     */
    async listAppointments({ date, doctorId, status, page = 1, limit = 20 }) {
        let sql = `
      SELECT a.*, p.first_name as patient_first_name, p.last_name as patient_last_name, p.patient_code,
             d.first_name as doctor_first_name, d.last_name as doctor_last_name, dep.name as department
      FROM appointments a
      JOIN patients p ON a.patient_id = p.id
      JOIN doctors d ON a.doctor_id = d.id
      JOIN departments dep ON d.department_id = dep.id
      WHERE 1=1
    `;
        const params = [];

        if (date) {
            sql += ' AND a.appointment_date = ?';
            params.push(date);
        }

        if (doctorId) {
            sql += ' AND a.doctor_id = ?';
            params.push(doctorId);
        }

        if (status) {
            sql += ' AND a.status = ?';
            params.push(status);
        }

        sql += ' ORDER BY a.appointment_date DESC, a.appointment_time ASC LIMIT ? OFFSET ?';
        params.push(limit, (page - 1) * limit);

        return db.query(sql, params);
    }

    /**
     * Get today's appointments
     */
    async getTodayAppointments() {
        const today = formatDate(new Date());
        return this.listAppointments({ date: today, limit: 100 });
    }

    /**
     * Book appointment
     */
    async bookAppointment(data, createdBy) {
        const { patientId, doctorId, date, time, symptoms, type } = data;

        // Check doctor availability
        const doctor = await db.queryOne('SELECT id, is_available FROM doctors WHERE id = ?', [doctorId]);
        if (!doctor || !doctor.is_available) {
            throw ApiError.badRequest('Doctor not available');
        }

        // Check for existing appointment at same time
        const existing = await db.queryOne(
            "SELECT id FROM appointments WHERE doctor_id = ? AND appointment_date = ? AND appointment_time = ? AND status NOT IN ('cancelled', 'completed')",
            [doctorId, date, time]
        );
        if (existing) {
            throw ApiError.conflict('Slot already booked');
        }

        const appointmentCode = generateCode.appointment();

        const result = await db.query(
            `INSERT INTO appointments (appointment_code, patient_id, doctor_id, appointment_date, appointment_time, symptoms, type, status, created_by, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, 'booked', ?, NOW())`,
            [appointmentCode, patientId, doctorId, date, time, symptoms, type || 'new', createdBy]
        );

        return { appointmentId: result.insertId, appointmentCode };
    }

    /**
     * Check-in patient
     */
    async checkInPatient(appointmentId, checkedInBy) {
        const appointment = await db.queryOne(
            "SELECT * FROM appointments WHERE id = ? AND status = 'booked'",
            [appointmentId]
        );

        if (!appointment) {
            throw ApiError.badRequest('Appointment not found or not in booked status');
        }

        // Generate token number for today
        const today = formatDate(new Date());
        const tokenResult = await db.queryOne(
            `SELECT MAX(token_number) as max_token FROM appointments WHERE doctor_id = ? AND appointment_date = ?`,
            [appointment.doctor_id, today]
        );
        const tokenNumber = (tokenResult.max_token || 0) + 1;

        await db.query(
            "UPDATE appointments SET status = 'checked_in', token_number = ?, checked_in_at = NOW(), updated_by = ? WHERE id = ?",
            [tokenNumber, checkedInBy, appointmentId]
        );

        return { appointmentId, tokenNumber, status: 'checked_in' };
    }

    /**
     * Cancel appointment
     */
    async cancelAppointment(appointmentId, cancelledBy) {
        await db.query(
            "UPDATE appointments SET status = 'cancelled', updated_by = ?, updated_at = NOW() WHERE id = ?",
            [cancelledBy, appointmentId]
        );
        return { appointmentId, status: 'cancelled' };
    }

    /**
     * Get current token queue
     */
    async getCurrentQueue(doctorId = null) {
        const today = formatDate(new Date());
        let sql = `
      SELECT a.id, a.token_number, a.appointment_time, a.status,
             p.first_name, p.last_name, p.patient_code,
             d.first_name as doctor_first_name, d.last_name as doctor_last_name
      FROM appointments a
      JOIN patients p ON a.patient_id = p.id
      JOIN doctors d ON a.doctor_id = d.id
      WHERE a.appointment_date = ? AND a.status IN ('checked_in', 'in_progress')
    `;
        const params = [today];

        if (doctorId) {
            sql += ' AND a.doctor_id = ?';
            params.push(doctorId);
        }

        sql += ' ORDER BY a.token_number ASC';

        return db.query(sql, params);
    }

    /**
     * Generate invoice
     */
    async generateInvoice(data, createdBy) {
        const { patientId, appointmentId, items, discountAmount = 0 } = data;

        // Calculate totals
        let subtotal = 0;
        for (const item of items) {
            subtotal += item.unitPrice * item.quantity;
        }

        // Get GST rate from config (default 18%)
        const gstConfig = await db.queryOne("SELECT config_value FROM system_config WHERE config_key = 'gst_rate'");
        const taxPercent = gstConfig ? parseFloat(gstConfig.config_value) : 18;
        const taxAmount = (subtotal - discountAmount) * (taxPercent / 100);
        const totalAmount = subtotal - discountAmount + taxAmount;

        return db.transaction(async (connection) => {
            const invoiceNumber = generateCode.invoice();

            const [invoiceResult] = await connection.execute(
                `INSERT INTO invoices (invoice_number, patient_id, appointment_id, subtotal, tax_percent, tax_amount, discount_amount, total_amount, status, created_by, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'pending', ?, NOW())`,
                [invoiceNumber, patientId, appointmentId, subtotal, taxPercent, taxAmount, discountAmount, totalAmount, createdBy]
            );

            const invoiceId = invoiceResult.insertId;

            // Insert invoice items
            for (const item of items) {
                await connection.execute(
                    `INSERT INTO invoice_items (invoice_id, item_type, description, quantity, unit_price, total_price, reference_id)
           VALUES (?, ?, ?, ?, ?, ?, ?)`,
                    [invoiceId, item.type, item.description, item.quantity, item.unitPrice, item.unitPrice * item.quantity, item.referenceId]
                );
            }

            return { invoiceId, invoiceNumber, totalAmount };
        });
    }

    /**
     * Get invoice
     */
    async getInvoice(invoiceId) {
        const invoice = await db.queryOne(
            `SELECT i.*, p.first_name, p.last_name, p.patient_code
       FROM invoices i
       JOIN patients p ON i.patient_id = p.id
       WHERE i.id = ?`,
            [invoiceId]
        );

        if (!invoice) {
            throw ApiError.notFound('Invoice not found');
        }

        const items = await db.query('SELECT * FROM invoice_items WHERE invoice_id = ?', [invoiceId]);
        invoice.items = items;

        return invoice;
    }

    /**
     * Process payment (Mock Gateway)
     */
    async processPayment(data, processedBy) {
        const { invoiceId, amount, paymentMethod } = data;

        const invoice = await db.queryOne("SELECT * FROM invoices WHERE id = ? AND status = 'pending'", [invoiceId]);
        if (!invoice) {
            throw ApiError.badRequest('Invoice not found or already paid');
        }

        if (amount !== invoice.total_amount) {
            throw ApiError.badRequest('Payment amount does not match invoice total');
        }

        const paymentCode = generateCode.payment();

        // Simulate mock payment gateway
        const mockGatewayResponse = {
            transactionId: `TXN${Date.now()}`,
            status: 'success', // In real scenario, this would come from gateway
            timestamp: new Date().toISOString(),
        };

        return db.transaction(async (connection) => {
            // Create payment record
            const [paymentResult] = await connection.execute(
                `INSERT INTO payments (payment_code, invoice_id, amount, payment_method, status, transaction_id, gateway_response, paid_at, created_by, created_at)
         VALUES (?, ?, ?, ?, 'success', ?, ?, NOW(), ?, NOW())`,
                [paymentCode, invoiceId, amount, paymentMethod, mockGatewayResponse.transactionId, JSON.stringify(mockGatewayResponse), processedBy]
            );

            // Update invoice status
            await connection.execute(
                "UPDATE invoices SET status = 'paid', updated_by = ?, updated_at = NOW() WHERE id = ?",
                [processedBy, invoiceId]
            );

            return {
                paymentId: paymentResult.insertId,
                paymentCode,
                transactionId: mockGatewayResponse.transactionId,
                status: 'success',
                message: 'Payment processed successfully (Mock Gateway)',
            };
        });
    }

    /**
     * Get available doctors
     */
    async getAvailableDoctors(departmentId = null) {
        let sql = `
      SELECT d.id, d.first_name, d.last_name, d.specialization, d.consultation_fee, dep.name as department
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
     * Get doctor available slots for a date
     */
    async getDoctorSlots(doctorId, date) {
        // Get doctor's schedule for that day
        const dayOfWeek = new Date(date).toLocaleDateString('en-US', { weekday: 'long' }).toLowerCase();

        const schedule = await db.queryOne(
            'SELECT * FROM doctor_schedules WHERE doctor_id = ? AND day_of_week = ? AND is_active = TRUE',
            [doctorId, dayOfWeek]
        );

        if (!schedule) {
            return { slots: [], message: 'No schedule for this day' };
        }

        // Get booked slots
        const bookedSlots = await db.query(
            "SELECT appointment_time FROM appointments WHERE doctor_id = ? AND appointment_date = ? AND status NOT IN ('cancelled')",
            [doctorId, date]
        );

        const bookedTimes = bookedSlots.map((s) => s.appointment_time);

        // Generate available slots
        const slots = [];
        let currentTime = new Date(`2000-01-01 ${schedule.start_time}`);
        const endTime = new Date(`2000-01-01 ${schedule.end_time}`);

        while (currentTime < endTime) {
            const timeStr = currentTime.toTimeString().slice(0, 5);
            if (!bookedTimes.includes(timeStr + ':00')) {
                slots.push(timeStr);
            }
            currentTime.setMinutes(currentTime.getMinutes() + schedule.slot_duration_minutes);
        }

        return { slots, schedule };
    }
}

module.exports = new ReceptionistService();
