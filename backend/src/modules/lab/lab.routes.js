const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const config = require('../../config');

const labController = require('./lab.controller');
const { authenticate, authorize, ROLES, validate } = require('../../middleware');
const { resultUploadValidation } = require('./lab.validators');

// Configure multer for file uploads
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, path.join(__dirname, '../../../', config.upload.dir, 'lab-results'));
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
        cb(null, `result-${uniqueSuffix}${path.extname(file.originalname)}`);
    },
});

const upload = multer({
    storage,
    limits: { fileSize: config.upload.maxFileSize },
    fileFilter: (req, file, cb) => {
        if (file.mimetype === 'application/pdf') {
            cb(null, true);
        } else {
            cb(new Error('Only PDF files are allowed'), false);
        }
    },
});

// All lab routes require lab technician role
router.use(authenticate, authorize(ROLES.LAB_TECHNICIAN, ROLES.ADMIN));

// Test queue
router.get('/tests/pending', labController.getPendingTests);
router.get('/tests/assigned', labController.getAssignedTests);
router.patch('/tests/:id/assign', labController.assignTest);
router.patch('/tests/:id/start', labController.startProcessing);

// Results upload
router.post('/results/upload', upload.single('resultFile'), resultUploadValidation, validate, labController.uploadResult);
router.patch('/results/:id/complete', labController.markComplete);

// Test catalog
router.get('/catalog/list', labController.getTestCatalog);

// Dashboard stats
router.get('/stats', labController.getLabStats);

module.exports = router;
