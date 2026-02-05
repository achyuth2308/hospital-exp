const { body } = require('express-validator');

const resultUploadValidation = [
    body('testItemId').isInt().withMessage('Test item ID required'),
    body('resultValue').optional().isString(),
    body('resultNotes').optional().isString(),
];

module.exports = {
    resultUploadValidation,
};
