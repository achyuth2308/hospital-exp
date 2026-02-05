const db = require('../../config/database');
const { ApiError, formatDate } = require('../../utils');

class LabService {
    /**
     * Get pending tests (not assigned)
     */
    async getPendingTests() {
        return db.query(
            `SELECT loi.*, lo.order_code, lo.priority, lo.ordered_at,
              ltc.test_name, ltc.test_code,
              p.first_name as patient_first_name, p.last_name as patient_last_name, p.patient_code,
              d.first_name as doctor_first_name, d.last_name as doctor_last_name
       FROM lab_order_items loi
       JOIN lab_orders lo ON loi.lab_order_id = lo.id
       JOIN lab_test_catalog ltc ON loi.test_id = ltc.id
       JOIN patients p ON lo.patient_id = p.id
       JOIN doctors d ON lo.ordered_by_doctor_id = d.id
       WHERE loi.status = 'pending' AND loi.assigned_to IS NULL
       ORDER BY 
         CASE lo.priority 
           WHEN 'stat' THEN 1 
           WHEN 'urgent' THEN 2 
           ELSE 3 
         END,
         lo.ordered_at ASC`
        );
    }

    /**
     * Get tests assigned to a lab technician
     */
    async getAssignedTests(userId) {
        return db.query(
            `SELECT loi.*, lo.order_code, lo.priority, lo.ordered_at,
              ltc.test_name, ltc.test_code,
              p.first_name as patient_first_name, p.last_name as patient_last_name, p.patient_code
       FROM lab_order_items loi
       JOIN lab_orders lo ON loi.lab_order_id = lo.id
       JOIN lab_test_catalog ltc ON loi.test_id = ltc.id
       JOIN patients p ON lo.patient_id = p.id
       WHERE loi.assigned_to = ? AND loi.status IN ('pending', 'processing')
       ORDER BY 
         CASE lo.priority WHEN 'stat' THEN 1 WHEN 'urgent' THEN 2 ELSE 3 END,
         lo.ordered_at ASC`,
            [userId]
        );
    }

    /**
     * Assign test to technician
     */
    async assignTest(testItemId, userId) {
        const item = await db.queryOne(
            "SELECT * FROM lab_order_items WHERE id = ? AND status = 'pending'",
            [testItemId]
        );

        if (!item) {
            throw ApiError.badRequest('Test not found or already assigned');
        }

        await db.query(
            'UPDATE lab_order_items SET assigned_to = ? WHERE id = ?',
            [userId, testItemId]
        );

        return { testItemId, assignedTo: userId };
    }

    /**
     * Start processing test
     */
    async startProcessing(testItemId, userId) {
        const item = await db.queryOne(
            "SELECT * FROM lab_order_items WHERE id = ? AND assigned_to = ?",
            [testItemId, userId]
        );

        if (!item) {
            throw ApiError.badRequest('Test not found or not assigned to you');
        }

        await db.query(
            "UPDATE lab_order_items SET status = 'processing' WHERE id = ?",
            [testItemId]
        );

        return { testItemId, status: 'processing' };
    }

    /**
     * Upload test result
     */
    async uploadResult(data, userId) {
        const { testItemId, resultValue, resultNotes, filePath } = data;

        const item = await db.queryOne(
            "SELECT loi.*, lo.id as lab_order_id FROM lab_order_items loi JOIN lab_orders lo ON loi.lab_order_id = lo.id WHERE loi.id = ? AND loi.assigned_to = ?",
            [testItemId, userId]
        );

        if (!item) {
            throw ApiError.badRequest('Test not found or not assigned to you');
        }

        await db.query(
            `UPDATE lab_order_items SET result_value = ?, result_notes = ?, result_file_path = ?, status = 'completed', completed_at = NOW(), completed_by = ? WHERE id = ?`,
            [resultValue, resultNotes, filePath, userId, testItemId]
        );

        // Check if all items in order are complete
        const pendingItems = await db.queryOne(
            "SELECT COUNT(*) as count FROM lab_order_items WHERE lab_order_id = ? AND status != 'completed'",
            [item.lab_order_id]
        );

        if (pendingItems.count === 0) {
            await db.query(
                "UPDATE lab_orders SET status = 'completed', updated_at = NOW() WHERE id = ?",
                [item.lab_order_id]
            );
        }

        return { testItemId, status: 'completed', filePath };
    }

    /**
     * Mark test complete (without file upload)
     */
    async markComplete(testItemId, data, userId) {
        const { resultValue, resultNotes } = data;

        await db.query(
            "UPDATE lab_order_items SET result_value = ?, result_notes = ?, status = 'completed', completed_at = NOW(), completed_by = ? WHERE id = ? AND assigned_to = ?",
            [resultValue, resultNotes, userId, testItemId, userId]
        );

        return { testItemId, status: 'completed' };
    }

    /**
     * Get test catalog
     */
    async getTestCatalog() {
        return db.query(
            'SELECT * FROM lab_test_catalog WHERE is_active = TRUE ORDER BY test_name'
        );
    }

    /**
     * Get lab statistics
     */
    async getLabStats(userId = null) {
        const today = formatDate(new Date());

        const [pending, myAssigned, completedToday, urgent] = await Promise.all([
            db.queryOne("SELECT COUNT(*) as count FROM lab_order_items WHERE status = 'pending' AND assigned_to IS NULL"),
            userId ? db.queryOne("SELECT COUNT(*) as count FROM lab_order_items WHERE assigned_to = ? AND status IN ('pending', 'processing')", [userId]) : { count: 0 },
            db.queryOne("SELECT COUNT(*) as count FROM lab_order_items WHERE status = 'completed' AND DATE(completed_at) = ?", [today]),
            db.queryOne("SELECT COUNT(*) as count FROM lab_order_items loi JOIN lab_orders lo ON loi.lab_order_id = lo.id WHERE loi.status != 'completed' AND lo.priority IN ('urgent', 'stat')"),
        ]);

        return {
            pendingTests: pending.count,
            myAssignedTests: myAssigned.count,
            completedToday: completedToday.count,
            urgentTests: urgent.count,
        };
    }
}

module.exports = new LabService();
