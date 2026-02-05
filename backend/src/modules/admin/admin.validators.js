const { body } = require('express-validator');

const createUserValidation = [
    body('email').isEmail().withMessage('Valid email required').normalizeEmail(),
    body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters'),
    body('role').isIn(['doctor', 'receptionist', 'lab_technician']).withMessage('Invalid role'),
    body('firstName').trim().isLength({ min: 2 }).withMessage('First name required'),
    body('lastName').trim().isLength({ min: 2 }).withMessage('Last name required'),
    body('departmentId').optional().isInt().withMessage('Department ID must be integer'),
    body('specialization').optional().isString(),
    body('consultationFee').optional().isDecimal().withMessage('Consultation fee must be decimal'),
];

const updateUserValidation = [
    body('email').optional().isEmail().withMessage('Valid email required'),
    body('isActive').optional().isBoolean(),
];

const createDepartmentValidation = [
    body('name').trim().isLength({ min: 2, max: 100 }).withMessage('Department name required'),
    body('description').optional().isString(),
];

module.exports = {
    createUserValidation,
    updateUserValidation,
    createDepartmentValidation,
};
