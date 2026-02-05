const { body } = require('express-validator');

const prescriptionValidation = [
    body('consultationId').isInt().withMessage('Consultation ID required'),
    body('patientId').isInt().withMessage('Patient ID required'),
    body('items').isArray({ min: 1 }).withMessage('At least one prescription item required'),
    body('items.*.medicineName').notEmpty().withMessage('Medicine name required'),
    body('items.*.dosage').notEmpty().withMessage('Dosage required'),
    body('items.*.frequency').notEmpty().withMessage('Frequency required'),
    body('items.*.duration').notEmpty().withMessage('Duration required'),
];

const labOrderValidation = [
    body('consultationId').isInt().withMessage('Consultation ID required'),
    body('patientId').isInt().withMessage('Patient ID required'),
    body('testIds').isArray({ min: 1 }).withMessage('At least one test required'),
    body('priority').optional().isIn(['routine', 'urgent', 'stat']).withMessage('Invalid priority'),
];

module.exports = {
    prescriptionValidation,
    labOrderValidation,
};
