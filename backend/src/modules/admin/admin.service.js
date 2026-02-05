const db = require('../../config/database');
const bcrypt = require('bcryptjs');
const { ApiError, generateCode } = require('../../utils');

class AdminService {
    /**
     * List all users with optional filters
     */
    async listUsers({ page = 1, limit = 20, role, isActive, search }) {
        let sql = `
      SELECT u.id, u.email, u.is_active, u.last_login, u.created_at,
             r.name as role
      FROM users u
      JOIN roles r ON u.role_id = r.id
      WHERE u.deleted_at IS NULL
    `;
        const params = [];

        if (role) {
            sql += ' AND r.name = ?';
            params.push(role);
        }

        if (isActive !== undefined) {
            sql += ' AND u.is_active = ?';
            params.push(isActive);
        }

        if (search) {
            sql += ' AND u.email LIKE ?';
            params.push(`%${search}%`);
        }

        // Count total
        const countSql = sql.replace('SELECT u.id, u.email, u.is_active, u.last_login, u.created_at, r.name as role', 'SELECT COUNT(*) as total');
        const countResult = await db.queryOne(countSql, params);
        const total = countResult.total;

        // Paginate
        sql += ' ORDER BY u.created_at DESC LIMIT ? OFFSET ?';
        params.push(limit, (page - 1) * limit);

        const users = await db.query(sql, params);

        return { users, total, page, limit };
    }

    /**
     * Create a new staff user (not patient)
     */
    async createUser(data, createdBy) {
        const { email, password, role, firstName, lastName, departmentId, specialization, consultationFee } = data;

        // Check email
        const existingUser = await db.queryOne('SELECT id FROM users WHERE email = ?', [email]);
        if (existingUser) {
            throw ApiError.conflict('Email already exists');
        }

        // Get role ID
        const roleRecord = await db.queryOne('SELECT id FROM roles WHERE name = ?', [role]);
        if (!roleRecord) {
            throw ApiError.badRequest('Invalid role');
        }

        const passwordHash = await bcrypt.hash(password, 12);

        return db.transaction(async (connection) => {
            // Create user
            const [userResult] = await connection.execute(
                'INSERT INTO users (email, password_hash, role_id, created_by, created_at) VALUES (?, ?, ?, ?, NOW())',
                [email, passwordHash, roleRecord.id, createdBy]
            );
            const userId = userResult.insertId;

            // Create role-specific record
            if (role === 'doctor') {
                const employeeCode = generateCode.employee();
                await connection.execute(
                    `INSERT INTO doctors (user_id, employee_code, first_name, last_name, department_id, specialization, consultation_fee, created_by, created_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, NOW())`,
                    [userId, employeeCode, firstName, lastName, departmentId, specialization, consultationFee, createdBy]
                );
            }

            // Log audit
            await this.logAudit(connection, createdBy, 'CREATE_USER', 'users', userId, null, { email, role });

            return { userId, email, role };
        });
    }

    /**
     * Update user
     */
    async updateUser(userId, data, updatedBy) {
        const user = await db.queryOne('SELECT id FROM users WHERE id = ? AND deleted_at IS NULL', [userId]);
        if (!user) {
            throw ApiError.notFound('User not found');
        }

        const { email, isActive } = data;
        const updates = [];
        const params = [];

        if (email) {
            updates.push('email = ?');
            params.push(email);
        }

        if (isActive !== undefined) {
            updates.push('is_active = ?');
            params.push(isActive);
        }

        if (updates.length === 0) {
            return { message: 'No changes made' };
        }

        updates.push('updated_by = ?', 'updated_at = NOW()');
        params.push(updatedBy, userId);

        await db.query(`UPDATE users SET ${updates.join(', ')} WHERE id = ?`, params);

        return { userId, updated: true };
    }

    /**
     * Deactivate user (soft)
     */
    async deactivateUser(userId, deactivatedBy) {
        await db.query('UPDATE users SET is_active = FALSE, updated_by = ?, updated_at = NOW() WHERE id = ?', [deactivatedBy, userId]);
        return { userId, isActive: false };
    }

    /**
     * Activate user
     */
    async activateUser(userId, activatedBy) {
        await db.query('UPDATE users SET is_active = TRUE, updated_by = ?, updated_at = NOW() WHERE id = ?', [activatedBy, userId]);
        return { userId, isActive: true };
    }

    /**
     * List departments
     */
    async listDepartments() {
        return db.query('SELECT * FROM departments WHERE is_active = TRUE ORDER BY name');
    }

    /**
     * Create department
     */
    async createDepartment(data, createdBy) {
        const { name, description } = data;

        const existing = await db.queryOne('SELECT id FROM departments WHERE name = ?', [name]);
        if (existing) {
            throw ApiError.conflict('Department already exists');
        }

        const result = await db.query(
            'INSERT INTO departments (name, description, created_by, created_at) VALUES (?, ?, ?, NOW())',
            [name, description, createdBy]
        );

        return { id: result.insertId, name };
    }

    /**
     * Update department
     */
    async updateDepartment(departmentId, data, updatedBy) {
        const { name, description, isActive } = data;

        await db.query(
            'UPDATE departments SET name = COALESCE(?, name), description = COALESCE(?, description), is_active = COALESCE(?, is_active), updated_by = ?, updated_at = NOW() WHERE id = ?',
            [name, description, isActive, updatedBy, departmentId]
        );

        return { departmentId, updated: true };
    }

    /**
     * Get system configuration
     */
    async getConfig() {
        const configs = await db.query('SELECT config_key, config_value FROM system_config');
        return configs.reduce((acc, c) => {
            acc[c.config_key] = c.config_value;
            return acc;
        }, {});
    }

    /**
     * Update configuration
     */
    async updateConfig(configs, updatedBy) {
        for (const [key, value] of Object.entries(configs)) {
            await db.query(
                'INSERT INTO system_config (config_key, config_value, updated_by, updated_at) VALUES (?, ?, ?, NOW()) ON DUPLICATE KEY UPDATE config_value = ?, updated_by = ?, updated_at = NOW()',
                [key, value, updatedBy, value, updatedBy]
            );
        }
        return { updated: true };
    }

    /**
     * Get daily report
     */
    async getDailyReport(date = new Date()) {
        const dateStr = date.toISOString().split('T')[0];

        const [appointments, revenue, patients] = await Promise.all([
            db.queryOne(
                `SELECT COUNT(*) as total,
                SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) as completed,
                SUM(CASE WHEN status = 'cancelled' THEN 1 ELSE 0 END) as cancelled
         FROM appointments WHERE DATE(appointment_date) = ?`,
                [dateStr]
            ),
            db.queryOne(
                `SELECT COALESCE(SUM(amount), 0) as total
         FROM payments WHERE status = 'success' AND DATE(paid_at) = ?`,
                [dateStr]
            ),
            db.queryOne(
                `SELECT COUNT(*) as new_patients
         FROM patients WHERE DATE(created_at) = ?`,
                [dateStr]
            ),
        ]);

        return {
            date: dateStr,
            appointments,
            revenue: revenue.total,
            newPatients: patients.new_patients,
        };
    }

    /**
     * Get revenue report
     */
    async getRevenueReport(startDate, endDate) {
        const revenue = await db.query(
            `SELECT DATE(paid_at) as date, SUM(amount) as total
       FROM payments
       WHERE status = 'success' AND paid_at BETWEEN ? AND ?
       GROUP BY DATE(paid_at)
       ORDER BY date`,
            [startDate, endDate]
        );

        return revenue;
    }

    /**
     * Get audit logs
     */
    async getAuditLogs({ page = 1, limit = 50, userId, action, entityType }) {
        let sql = `
      SELECT al.*, u.email as user_email
      FROM audit_logs al
      LEFT JOIN users u ON al.user_id = u.id
      WHERE 1=1
    `;
        const params = [];

        if (userId) {
            sql += ' AND al.user_id = ?';
            params.push(userId);
        }

        if (action) {
            sql += ' AND al.action = ?';
            params.push(action);
        }

        if (entityType) {
            sql += ' AND al.entity_type = ?';
            params.push(entityType);
        }

        sql += ' ORDER BY al.created_at DESC LIMIT ? OFFSET ?';
        params.push(limit, (page - 1) * limit);

        return db.query(sql, params);
    }

    /**
     * Log audit entry
     */
    async logAudit(connection, userId, action, entityType, entityId, oldValues, newValues) {
        await connection.execute(
            'INSERT INTO audit_logs (user_id, action, entity_type, entity_id, old_values, new_values, created_at) VALUES (?, ?, ?, ?, ?, ?, NOW())',
            [userId, action, entityType, entityId, JSON.stringify(oldValues), JSON.stringify(newValues)]
        );
    }
}

module.exports = new AdminService();
