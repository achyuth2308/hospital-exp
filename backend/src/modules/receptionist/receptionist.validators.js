const { body } = require('express-validator');

const patientValidation = [
    body('firstName').trim().isLength({ min: 2 }).withMessage('First name required'),
    body('lastName').trim().isLength({ min: 2 }).withMessage('Last name required'),
    body('dateOfBirth').isDate().withMessage('Valid date of birth required'),
    body('gender').isIn(['male', 'female', 'other']).withMessage('Invalid gender'),
    body('phone').matches(/^[0-9]{10}$/).withMessage('Phone must be 10 digits'),
    body('email').optional().isEmail().withMessage('Valid email required'),
    body('bloodGroup').optional().isIn(['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']).withMessage('Invalid blood group'),
];

const appointmentValidation = [
    body('patientId').isInt().withMessage('Patient ID required'),
    body('doctorId').isInt().withMessage('Doctor ID required'),
    body('date').isDate().withMessage('Valid date required'),
    body('time').matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/).withMessage('Valid time required (HH:MM)'),
    body('type').optional().isIn(['new', 'follow_up']).withMessage('Invalid appointment type'),
];

const billingValidation = [
    body('patientId').isInt().withMessage('Patient ID required'),
    body('items').isArray({ min: 1 }).withMessage('At least one billing item required'),
    body('items.*.type').isIn(['consultation', 'lab_test', 'procedure', 'other']).withMessage('Invalid item type'),
    body('items.*.description').notEmpty().withMessage('Item description required'),
    body('items.*.unitPrice').isDecimal().withMessage('Unit price must be decimal'),
    body('items.*.quantity').optional().isInt({ min: 1 }).withMessage('Quantity must be positive integer'),
];

module.exports = {
    patientValidation,
    appointmentValidation,
    billingValidation,
};
