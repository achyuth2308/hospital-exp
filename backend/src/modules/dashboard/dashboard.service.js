const db = require('../../config/database');
const { formatDate } = require('../../utils');

class DashboardService {
    /**
     * Get today's date formatted
     */
    getToday() {
        return formatDate(new Date());
    }

    /**
     * Admin dashboard statistics
     */
    async getAdminStats() {
        const today = this.getToday();

        const [todayPatients, activeAppointments, todayRevenue, pendingLabTests, appointments30Days, revenue30Days] = await Promise.all([
            db.queryOne('SELECT COUNT(*) as count FROM patients WHERE DATE(created_at) = ?', [today]),
            db.queryOne("SELECT COUNT(*) as count FROM appointments WHERE appointment_date = ? AND status NOT IN ('cancelled', 'completed')", [today]),
            db.queryOne("SELECT COALESCE(SUM(amount), 0) as total FROM payments WHERE status = 'success' AND DATE(paid_at) = ?", [today]),
            db.queryOne("SELECT COUNT(*) as count FROM lab_order_items WHERE status = 'pending'"),
            // Trends - last 30 days appointments
            db.query(
                `SELECT DATE(appointment_date) as date, COUNT(*) as count 
         FROM appointments 
         WHERE appointment_date >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)
         GROUP BY DATE(appointment_date) ORDER BY date`
            ),
            // Trends - last 30 days revenue
            db.query(
                `SELECT DATE(paid_at) as date, SUM(amount) as total 
         FROM payments 
         WHERE status = 'success' AND paid_at >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)
         GROUP BY DATE(paid_at) ORDER BY date`
            ),
        ]);

        return {
            kpis: {
                todayPatients: todayPatients.count,
                activeAppointments: activeAppointments.count,
                todayRevenue: parseFloat(todayRevenue.total),
                pendingLabTests: pendingLabTests.count,
            },
            trends: {
                appointments: appointments30Days,
                revenue: revenue30Days,
            },
        };
    }

    /**
     * Doctor dashboard statistics
     */
    async getDoctorStats(userId) {
        const today = this.getToday();
        const doctorId = await this.getDoctorId(userId);

        const [todayAppointments, completed, inQueue, pendingLabReviews, weekTrend] = await Promise.all([
            db.queryOne('SELECT COUNT(*) as count FROM appointments WHERE doctor_id = ? AND appointment_date = ?', [doctorId, today]),
            db.queryOne("SELECT COUNT(*) as count FROM appointments WHERE doctor_id = ? AND appointment_date = ? AND status = 'completed'", [doctorId, today]),
            db.queryOne("SELECT COUNT(*) as count FROM appointments WHERE doctor_id = ? AND appointment_date = ? AND status = 'checked_in'", [doctorId, today]),
            db.queryOne(
                `SELECT COUNT(*) as count FROM lab_order_items loi 
         JOIN lab_orders lo ON loi.lab_order_id = lo.id 
         WHERE lo.ordered_by_doctor_id = ? AND loi.status = 'completed' 
         AND loi.completed_at >= DATE_SUB(NOW(), INTERVAL 7 DAY)`,
                [doctorId]
            ),
            db.query(
                `SELECT DATE(appointment_date) as date, COUNT(*) as count 
         FROM appointments 
         WHERE doctor_id = ? AND appointment_date >= DATE_SUB(CURDATE(), INTERVAL 7 DAY)
         GROUP BY DATE(appointment_date) ORDER BY date`,
                [doctorId]
            ),
        ]);

        return {
            kpis: {
                todayAppointments: todayAppointments.count,
                completed: completed.count,
                inQueue: inQueue.count,
                pendingLabReviews: pendingLabReviews.count,
            },
            trends: {
                weeklyAppointments: weekTrend,
            },
        };
    }

    /**
     * Receptionist dashboard statistics
     */
    async getReceptionistStats() {
        const today = this.getToday();

        const [walkinsToday, appointmentsToday, checkedIn, billsGenerated, appointmentsByDoctor] = await Promise.all([
            db.queryOne('SELECT COUNT(*) as count FROM patients WHERE DATE(created_at) = ? AND user_id IS NULL', [today]),
            db.queryOne('SELECT COUNT(*) as count FROM appointments WHERE appointment_date = ?', [today]),
            db.queryOne("SELECT COUNT(*) as count FROM appointments WHERE appointment_date = ? AND status = 'checked_in'", [today]),
            db.queryOne('SELECT COUNT(*) as count FROM invoices WHERE DATE(created_at) = ?', [today]),
            db.query(
                `SELECT d.first_name, d.last_name, COUNT(a.id) as count 
         FROM appointments a 
         JOIN doctors d ON a.doctor_id = d.id 
         WHERE a.appointment_date = ? 
         GROUP BY d.id ORDER BY count DESC`,
                [today]
            ),
        ]);

        return {
            kpis: {
                walkinsToday: walkinsToday.count,
                appointmentsToday: appointmentsToday.count,
                checkedIn: checkedIn.count,
                billsGenerated: billsGenerated.count,
            },
            charts: {
                appointmentsByDoctor,
            },
        };
    }

    /**
     * Lab technician dashboard statistics
     */
    async getLabStats(userId) {
        const today = this.getToday();

        const [pending, myAssigned, completedToday, urgent, testsByType] = await Promise.all([
            db.queryOne("SELECT COUNT(*) as count FROM lab_order_items WHERE status = 'pending' AND assigned_to IS NULL"),
            db.queryOne("SELECT COUNT(*) as count FROM lab_order_items WHERE assigned_to = ? AND status IN ('pending', 'processing')", [userId]),
            db.queryOne("SELECT COUNT(*) as count FROM lab_order_items WHERE status = 'completed' AND DATE(completed_at) = ?", [today]),
            db.queryOne(
                `SELECT COUNT(*) as count FROM lab_order_items loi 
         JOIN lab_orders lo ON loi.lab_order_id = lo.id 
         WHERE loi.status != 'completed' AND lo.priority IN ('urgent', 'stat')`
            ),
            db.query(
                `SELECT ltc.test_name, COUNT(loi.id) as count 
         FROM lab_order_items loi 
         JOIN lab_test_catalog ltc ON loi.test_id = ltc.id 
         WHERE DATE(loi.completed_at) = ? OR loi.status IN ('pending', 'processing')
         GROUP BY ltc.id ORDER BY count DESC LIMIT 10`,
                [today]
            ),
        ]);

        return {
            kpis: {
                pendingTests: pending.count,
                myAssignedTests: myAssigned.count,
                completedToday: completedToday.count,
                urgentTests: urgent.count,
            },
            charts: {
                testsByType,
            },
        };
    }

    /**
     * Patient dashboard statistics
     */
    async getPatientStats(userId) {
        const patientId = await this.getPatientId(userId);

        const [upcoming, pastVisits, pendingReports, outstandingBills] = await Promise.all([
            db.queryOne("SELECT COUNT(*) as count FROM appointments WHERE patient_id = ? AND appointment_date >= CURDATE() AND status = 'booked'", [patientId]),
            db.queryOne("SELECT COUNT(*) as count FROM consultations WHERE patient_id = ?", [patientId]),
            db.queryOne(
                `SELECT COUNT(*) as count FROM lab_order_items loi 
         JOIN lab_orders lo ON loi.lab_order_id = lo.id 
         WHERE lo.patient_id = ? AND loi.status != 'completed'`,
                [patientId]
            ),
            db.queryOne("SELECT COALESCE(SUM(total_amount), 0) as total FROM invoices WHERE patient_id = ? AND status = 'pending'", [patientId]),
        ]);

        return {
            kpis: {
                upcomingAppointments: upcoming.count,
                pastVisits: pastVisits.count,
                pendingReports: pendingReports.count,
                outstandingBills: parseFloat(outstandingBills.total),
            },
        };
    }

    /**
     * Helper: Get doctor ID from user ID
     */
    async getDoctorId(userId) {
        const doctor = await db.queryOne('SELECT id FROM doctors WHERE user_id = ?', [userId]);
        return doctor ? doctor.id : null;
    }

    /**
     * Helper: Get patient ID from user ID
     */
    async getPatientId(userId) {
        const patient = await db.queryOne('SELECT id FROM patients WHERE user_id = ?', [userId]);
        return patient ? patient.id : null;
    }
}

module.exports = new DashboardService();
