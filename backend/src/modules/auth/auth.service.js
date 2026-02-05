const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const config = require('../../config');
const db = require('../../config/database');
const { ApiError, generateCode } = require('../../utils');

class AuthService {
    /**
     * Register a new patient (self-registration)
     */
    async registerPatient(data) {
        const { email, password, firstName, lastName, dateOfBirth, gender, phone } = data;

        // Check if email already exists
        const existingUser = await db.queryOne('SELECT id FROM users WHERE email = ?', [email]);
        if (existingUser) {
            throw ApiError.conflict('Email already registered');
        }

        // Get patient role ID
        const patientRole = await db.queryOne("SELECT id FROM roles WHERE name = 'patient'");
        if (!patientRole) {
            throw ApiError.internal('Patient role not configured');
        }

        // Hash password
        const passwordHash = await bcrypt.hash(password, 12);

        // Transaction: Create user and patient record
        return db.transaction(async (connection) => {
            // Create user
            const [userResult] = await connection.execute(
                'INSERT INTO users (email, password_hash, role_id, created_at) VALUES (?, ?, ?, NOW())',
                [email, passwordHash, patientRole.id]
            );
            const userId = userResult.insertId;

            // Generate patient code
            const patientCode = generateCode.patient();

            // Create patient record
            const [patientResult] = await connection.execute(
                `INSERT INTO patients (user_id, patient_code, first_name, last_name, date_of_birth, gender, phone, email, created_at, created_by)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, NOW(), ?)`,
                [userId, patientCode, firstName, lastName, dateOfBirth, gender, phone, email, userId]
            );

            return {
                userId,
                patientId: patientResult.insertId,
                patientCode,
                email,
            };
        });
    }

    /**
     * Login user with email and password
     */
    async login(email, password) {
        // Find user with role
        const user = await db.queryOne(
            `SELECT u.id, u.email, u.password_hash, u.is_active, r.name as role
       FROM users u
       JOIN roles r ON u.role_id = r.id
       WHERE u.email = ? AND u.deleted_at IS NULL`,
            [email]
        );

        if (!user) {
            throw ApiError.unauthorized('Invalid email or password');
        }

        if (!user.is_active) {
            throw ApiError.unauthorized('Account is deactivated');
        }

        // Verify password
        const isValidPassword = await bcrypt.compare(password, user.password_hash);
        if (!isValidPassword) {
            throw ApiError.unauthorized('Invalid email or password');
        }

        // Update last login
        await db.query('UPDATE users SET last_login = NOW() WHERE id = ?', [user.id]);

        // Generate tokens
        const accessToken = this.generateAccessToken(user);
        const refreshToken = await this.generateRefreshToken(user.id);

        // Get profile data based on role
        const profile = await this.getUserProfile(user.id, user.role);

        return {
            user: {
                id: user.id,
                email: user.email,
                role: user.role,
                profile,
            },
            accessToken,
            refreshToken,
        };
    }

    /**
     * Refresh access token using refresh token
     */
    async refreshToken(refreshToken) {
        // Find valid refresh token
        const tokenRecord = await db.queryOne(
            `SELECT rt.*, u.email, r.name as role
       FROM refresh_tokens rt
       JOIN users u ON rt.user_id = u.id
       JOIN roles r ON u.role_id = r.id
       WHERE rt.token = ? AND rt.expires_at > NOW() AND u.is_active = TRUE`,
            [refreshToken]
        );

        if (!tokenRecord) {
            throw ApiError.unauthorized('Invalid or expired refresh token');
        }

        // Generate new access token
        const accessToken = this.generateAccessToken({
            id: tokenRecord.user_id,
            email: tokenRecord.email,
            role: tokenRecord.role,
        });

        return { accessToken };
    }

    /**
     * Logout - invalidate refresh token
     */
    async logout(userId, refreshToken) {
        await db.query(
            'DELETE FROM refresh_tokens WHERE user_id = ? AND token = ?',
            [userId, refreshToken]
        );
        return true;
    }

    /**
     * Change password
     */
    async changePassword(userId, currentPassword, newPassword) {
        const user = await db.queryOne('SELECT password_hash FROM users WHERE id = ?', [userId]);
        if (!user) {
            throw ApiError.notFound('User not found');
        }

        const isValid = await bcrypt.compare(currentPassword, user.password_hash);
        if (!isValid) {
            throw ApiError.badRequest('Current password is incorrect');
        }

        const newHash = await bcrypt.hash(newPassword, 12);
        await db.query('UPDATE users SET password_hash = ?, updated_at = NOW() WHERE id = ?', [
            newHash,
            userId,
        ]);

        // Invalidate all refresh tokens
        await db.query('DELETE FROM refresh_tokens WHERE user_id = ?', [userId]);

        return true;
    }

    /**
     * Generate JWT access token
     */
    generateAccessToken(user) {
        return jwt.sign(
            {
                userId: user.id,
                email: user.email,
                role: user.role,
            },
            config.jwt.secret,
            { expiresIn: config.jwt.expiry }
        );
    }

    /**
     * Generate and store refresh token
     */
    async generateRefreshToken(userId) {
        const token = generateCode.uuid();
        const expiresAt = new Date();
        expiresAt.setDate(expiresAt.getDate() + 7); // 7 days

        await db.query(
            'INSERT INTO refresh_tokens (user_id, token, expires_at) VALUES (?, ?, ?)',
            [userId, token, expiresAt]
        );

        return token;
    }

    /**
     * Get user profile based on role
     */
    async getUserProfile(userId, role) {
        switch (role) {
            case 'patient': {
                return db.queryOne(
                    'SELECT id, patient_code, first_name, last_name FROM patients WHERE user_id = ?',
                    [userId]
                );
            }
            case 'doctor': {
                return db.queryOne(
                    `SELECT d.id, d.employee_code, d.first_name, d.last_name, d.specialization, dep.name as department
           FROM doctors d
           JOIN departments dep ON d.department_id = dep.id
           WHERE d.user_id = ?`,
                    [userId]
                );
            }
            default:
                return null;
        }
    }
}

module.exports = new AuthService();
