const express = require('express');
const router = express.Router();

const adminController = require('./admin.controller');
const { authenticate, authorize, ROLES, validate } = require('../../middleware');
const {
    createUserValidation,
    updateUserValidation,
    createDepartmentValidation,
} = require('./admin.validators');

// All admin routes require admin role
router.use(authenticate, authorize(ROLES.ADMIN));

// User management
router.get('/users/list', adminController.listUsers);
router.post('/users/create', createUserValidation, validate, adminController.createUser);
router.put('/users/:id/update', updateUserValidation, validate, adminController.updateUser);
router.patch('/users/:id/deactivate', adminController.deactivateUser);
router.patch('/users/:id/activate', adminController.activateUser);

// Department management
router.get('/departments/list', adminController.listDepartments);
router.post('/departments/create', createDepartmentValidation, validate, adminController.createDepartment);
router.put('/departments/:id/update', adminController.updateDepartment);

// Configuration
router.get('/config', adminController.getConfig);
router.put('/config/update', adminController.updateConfig);

// Reports
router.get('/reports/daily', adminController.getDailyReport);
router.get('/reports/revenue', adminController.getRevenueReport);

// Audit logs
router.get('/audit/logs', adminController.getAuditLogs);

module.exports = router;
