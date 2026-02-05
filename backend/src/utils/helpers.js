const { v4: uuidv4 } = require('uuid');

/**
 * Generate unique codes for various entities
 */
const generateCode = {
    patient: () => `PAT${Date.now().toString(36).toUpperCase()}`,
    appointment: () => `APT${Date.now().toString(36).toUpperCase()}`,
    prescription: () => `RX${Date.now().toString(36).toUpperCase()}`,
    labOrder: () => `LAB${Date.now().toString(36).toUpperCase()}`,
    invoice: () => `INV${Date.now().toString(36).toUpperCase()}`,
    payment: () => `PAY${Date.now().toString(36).toUpperCase()}`,
    employee: () => `EMP${Date.now().toString(36).toUpperCase()}`,
    uuid: () => uuidv4(),
};

/**
 * Format date to MySQL compatible format
 */
const formatDate = (date) => {
    if (!date) return null;
    const d = new Date(date);
    return d.toISOString().split('T')[0];
};

/**
 * Format datetime to MySQL compatible format
 */
const formatDateTime = (date) => {
    if (!date) return null;
    const d = new Date(date);
    return d.toISOString().slice(0, 19).replace('T', ' ');
};

/**
 * Calculate age from date of birth
 */
const calculateAge = (dob) => {
    const today = new Date();
    const birthDate = new Date(dob);
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
        age--;
    }
    return age;
};

/**
 * Sanitize object - remove undefined/null values
 */
const sanitizeObject = (obj) => {
    return Object.fromEntries(
        Object.entries(obj).filter(([_, v]) => v !== undefined && v !== null)
    );
};

/**
 * Build SET clause for UPDATE queries
 */
const buildUpdateQuery = (tableName, data, whereClause) => {
    const sanitized = sanitizeObject(data);
    const keys = Object.keys(sanitized);
    const setClause = keys.map((key) => `${key} = ?`).join(', ');
    const values = Object.values(sanitized);

    return {
        sql: `UPDATE ${tableName} SET ${setClause} WHERE ${whereClause}`,
        values,
    };
};

/**
 * Async handler wrapper to avoid try-catch in every controller
 */
const asyncHandler = (fn) => (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
};

module.exports = {
    generateCode,
    formatDate,
    formatDateTime,
    calculateAge,
    sanitizeObject,
    buildUpdateQuery,
    asyncHandler,
};
