const { body } = require('express-validator');

const updateProfileValidation = [
    body('phone').optional().matches(/^[0-9]{10}$/).withMessage('Phone must be 10 digits'),
    body('email').optional().isEmail().withMessage('Valid email required'),
    body('address').optional().isString(),
    body('emergencyContactName').optional().isString(),
    body('emergencyContactPhone').optional().matches(/^[0-9]{10}$/).withMessage('Phone must be 10 digits'),
];

module.exports = {
    updateProfileValidation,
};
